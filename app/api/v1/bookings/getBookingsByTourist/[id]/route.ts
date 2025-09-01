import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";
import Booking from "@/models/Booking";
import Guide from "@/models/Guide"; // 👈 make sure this is imported
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    console.log("Fetching bookings for tourist ID:", id);

    if (!id) {
      return NextResponse.json(
        { message: "Tourist ID is required" },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    await connectToMongoDb();

    // Fetch bookings for the given tourist ID from the database
    const bookings = await Booking.find({ tourist: id })
      .populate("tourist") // tourist user info
      .populate({
        path: "guide", // populate guide
        populate: {
          path: "user", // inside guide, populate the linked user
          model: "User",
        },
      });

    if (!bookings || bookings.length === 0) {
      return NextResponse.json(
        { message: "No bookings found for this tourist" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: bookings }, { status: 200 });
  } catch (error) {
    console.error("Error fetching bookings for tourist:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}
