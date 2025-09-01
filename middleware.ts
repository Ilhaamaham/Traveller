import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    // If user is not authenticated and trying to access protected routes
    if (!token) {
      // Redirect to login if trying to access /tourselection or /guide routes
      if (
        pathname.startsWith("/tourselection") ||
        pathname.startsWith("/guide") ||
        pathname.startsWith("/admin")
      ) {
        return NextResponse.redirect(new URL("/auth/login", req.url));
      }
      // Allow access to other routes when not authenticated
      return NextResponse.next();
    }

    // User is authenticated - check role-based access
    const userRole = token.role as string;
    const userId = token.id as string;

    // Protect /tourselection - only accessible when logged in (any role)
    if (pathname.startsWith("/tourselection")) {
      return NextResponse.next();
    }

    // Protect /guide routes - only guides can access their own profile
    if (pathname.startsWith("/guide/")) {
      // Extract the user ID from the path (assuming format /guide/[userId])
      const pathSegments = pathname.split("/");
      const profileUserId = pathSegments[2]; // /guide/[userId]

      // Only allow access if user is a guide and accessing their own profile
      if (userRole === "guide" && userId === profileUserId) {
        return NextResponse.next();
      }

      // Redirect guides to their own profile if trying to access another guide's profile
      if (userRole === "guide" && userId !== profileUserId) {
        return NextResponse.redirect(new URL(`/guide/${userId}`, req.url));
      }

      // Redirect non-guides to home or appropriate page
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (pathname === "/") {
      if (userRole === "guide") {
        return NextResponse.redirect(new URL(`/guide/${userId}`, req.url));
      }
      if (userRole === "admin") {
        return NextResponse.redirect(new URL("/admin/dashboard", req.url));
      }
    }

    // Allow access to all other routes
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Always allow access to auth pages and public routes
        if (
          pathname.startsWith("/auth") ||
          pathname.startsWith("/api/auth") ||
          pathname.startsWith("/_next") ||
          pathname.startsWith("/favicon")
        ) {
          return true;
        }

        // For protected routes, check if user is authenticated
        if (
          pathname.startsWith("/tourselection") ||
          pathname.startsWith("/guide")
        ) {
          return !!token;
        }

        // Allow access to other routes regardless of authentication
        return true;
      },
    },
  }
);

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (NextAuth API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
