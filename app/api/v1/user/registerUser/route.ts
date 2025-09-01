import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";
import { NextResponse } from "next/server";
import User from "@/models/User";
import Guide from "@/models/Guide";
import { hash } from "bcrypt";

export async function POST(request: Request) {
  try {
    await connectToMongoDb();

    const { name, email, password, phone, role, guideDetails } =
      await request.json();

    // Validate required fields
    if (!name || !email || !password || !phone || !role) {
      return NextResponse.json(
        {
          error: "All fields (name, email, password, phone, role) are required",
        },
        { status: 400 }
      );
    }

    // Additional validation for guide registration
    if (role === "guide") {
      if (!guideDetails) {
        return NextResponse.json(
          { error: "Guide details are required for guide registration" },
          { status: 400 }
        );
      }

      const { bio, experience, languages, hourlyRate, city, country } =
        guideDetails;

      if (
        !bio ||
        !city ||
        !country ||
        hourlyRate <= 0 ||
        !languages ||
        languages.length === 0
      ) {
        return NextResponse.json(
          {
            error:
              "All guide fields (bio, experience, languages, hourly rate, city, country) are required",
          },
          { status: 400 }
        );
      }

      if (bio.length > 500) {
        return NextResponse.json(
          { error: "Bio cannot exceed 500 characters" },
          { status: 400 }
        );
      }

      if (experience < 0) {
        return NextResponse.json(
          { error: "Experience cannot be negative" },
          { status: 400 }
        );
      }
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Create new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role,
      isVerified: false,
    });

    const savedUser = await newUser.save();

    // If user is a guide, create guide profile
    let savedGuide = null;
    if (role === "guide") {
      const newGuide = new Guide({
        user: savedUser._id,
        bio: guideDetails.bio,
        experience: guideDetails.experience,
        languages: guideDetails.languages.filter(
          (lang: string) => lang.trim() !== ""
        ),
        specializations: guideDetails.specializations || [],
        hourlyRate: guideDetails.hourlyRate,
        location: {
          city: guideDetails.city,
          country: guideDetails.country,
          coordinates: {
            lat: guideDetails.coordinates?.lat || 0,
            lng: guideDetails.coordinates?.lng || 0,
          },
        },
        verificationStatus: "pending",
        isActive: true,
      });

      savedGuide = await newGuide.save();
    }

    // Return user data without password
    const { password: _, ...userWithoutPassword } = savedUser.toObject();

    const responseData: any = {
      message: "User registered successfully",
      user: userWithoutPassword,
    };

    // Include guide data if it was created
    if (savedGuide) {
      responseData.guide = savedGuide.toObject();
    }

    return NextResponse.json(responseData, { status: 201 });
  } catch (error) {
    console.error("Error registering user:", error);

    // Handle validation errors
    if (error instanceof Error && error.name === "ValidationError") {
      return NextResponse.json(
        { error: "Validation failed", details: error.message },
        { status: 400 }
      );
    }

    // Handle duplicate key errors (e.g., email already exists)
    if (
      error instanceof Error &&
      "code" in error &&
      (error as any).code === 11000
    ) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
