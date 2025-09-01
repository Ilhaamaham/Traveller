import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";
import Guide from "@/models/Guide";
import { NextResponse } from "next/server";

// App Router API Route: app/api/v1/guides/getGuideById/[id]/route.ts
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    console.log("Fetching guide by ID:", id);

    if (!id) {
      return NextResponse.json(
        { message: "Guide ID is required" },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    await connectToMongoDb();

    // Fetch the guide by ID from the database
    const guide = await Guide.findOne({ user: id });

    if (!guide) {
      return NextResponse.json({ message: "Guide not found" }, { status: 404 });
    }

    // Return the guide as JSON response
    return NextResponse.json({ data: guide }, { status: 200 });
  } catch (error) {
    console.error("Error fetching guide by ID:", error);
    return NextResponse.json(
      { error: "Failed to fetch guide" },
      { status: 500 }
    );
  }
}
