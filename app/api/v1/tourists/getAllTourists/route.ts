import User from "@/models/User";
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Connect to MongoDB
    await connectToMongoDb();

    // Fetch all tourists from the database and populate user details
    const tourists = await User.find({ role: "tourist" }).select(
      "name email phone isActive "
    );

    if (!tourists || tourists.length === 0) {
      return NextResponse.json(
        { message: "No tourists found" },
        { status: 404 }
      );
    }

    // Return the tourists with populated user details as JSON response
    return NextResponse.json({ data: tourists }, { status: 200 });
  } catch (error) {
    console.error("Error fetching tourists:", error);
    return NextResponse.json(
      { error: "Failed to fetch tourists" },
      { status: 500 }
    );
  }
}
