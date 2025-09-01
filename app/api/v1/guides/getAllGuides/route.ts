import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";
import Guide from "@/models/Guide";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Connect to MongoDB
    await connectToMongoDb();

    // Fetch all guides from the database and populate user details
    const guides = await Guide.find({}).populate({
      path: "user",
      select: "name email phone avatar role isVerified",
    });

    if (!guides || guides.length === 0) {
      return NextResponse.json({ message: "No guides found" }, { status: 404 });
    }
    console.log("Fetched guides:", guides);

    // Return the guides with populated user details as JSON response
    return NextResponse.json({ data: guides }, { status: 200 });
  } catch (error) {
    console.error("Error fetching guides:", error);
    return NextResponse.json(
      { error: "Failed to fetch guides" },
      { status: 500 }
    );
  }
}
