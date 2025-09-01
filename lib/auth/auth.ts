import { compare } from "bcrypt";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import {
  NextAuthOptions,
  User as NextAuthUser,
  DefaultSession,
} from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";
import User from "@/models/User";

declare module "next-auth" {
  interface User {
    id: string;
    role: string;
    avatar: string;
    phone: string;
    isVerified: boolean;
  }
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
      avatar: string;
      phone: string;
      isVerified: boolean;
    } & DefaultSession["user"];
  }
}

export async function comparePassword(password: string, hashPassword: string) {
  const isValid = await compare(password, hashPassword);
  return isValid;
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "text",
          placeholder: "your@email.com",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },
      authorize: async (credentials: any) => {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        console.log("Authorizing with credentials:", credentials);

        try {
          await connectToMongoDb();

          const user = await User.findOne({ email: credentials.email }).select(
            "+password"
          );

          if (!user) {
            return null;
          }

          // Verify password
          const isPasswordValid = await comparePassword(
            credentials.password,
            user.password
          );
          if (!isPasswordValid) {
            return null;
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
            avatar: user.avatar,
            phone: user.phone,
            isVerified: user.isVerified,
          };
        } catch (error) {
          console.error("Error in credentials authorization:", error);
          return null;
        }
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID || "",
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET || "",
    }),
  ],
  callbacks: {
    async signIn({
      user,
      account,
    }: {
      user: any;
      account: any;
    }): Promise<boolean> {
      if (account?.provider === "google" || account?.provider === "facebook") {
        try {
          await connectToMongoDb();
          console.log("Social login user info:", user);

          // Check if user already exists
          const existingUser = await User.findOne({ email: user?.email });

          if (existingUser) {
            // Update user data from social login if needed
            user.id = existingUser._id.toString();
            user.name = existingUser.name;
            user.role = existingUser.role;
            user.avatar = existingUser.avatar || user?.image || "";
            user.phone = existingUser.phone;
            user.isVerified = existingUser.isVerified;
            return true;
          } else {
            // Create new user for social login
            const newUser = new User({
              name: user?.name,
              email: user?.email,
              avatar: user?.image || "",
              password: Math.random().toString(36).slice(-8), // Generate random password for social users
              phone: "", // Will need to be filled later
              role: "tourist", // Default role for new social users
              isVerified: true, // Social logins are considered verified
            });

            const savedUser = await newUser.save();

            user.id = savedUser._id.toString();
            user.name = savedUser.name;
            user.role = savedUser.role;
            user.avatar = savedUser.avatar;
            user.phone = savedUser.phone;
            user.isVerified = savedUser.isVerified;

            return true;
          }
        } catch (error) {
          console.error("Error in social sign in:", error);
          return false;
        }
      }
      return true;
    },

    async session({ session, token }) {
      if (session.user && token) {
        session.user = {
          ...session.user,
          id: token.id as string,
          email: token.email ?? "",
          name: token.name ?? "",
          role: typeof token.role === "string" ? token.role : "tourist",
          avatar: typeof token.avatar === "string" ? token.avatar : "",
          phone: typeof token.phone === "string" ? token.phone : "",
          isVerified:
            typeof token.isVerified === "boolean" ? token.isVerified : false,
        };
      }
      return session;
    },

    async jwt({ token, user }) {
      if (user) {
        return {
          ...token,
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          phone: user.phone,
          isVerified: user.isVerified,
        };
      }
      return token;
    },
  },

  pages: {
    signIn: "/auth/login",
    signOut: "/auth/signout",
    error: "/auth/error",
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  // Enable debug messages in development
  debug: process.env.NODE_ENV === "development",
};
