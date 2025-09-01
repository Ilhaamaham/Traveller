import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";
import Booking from "@/models/Booking";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { status } = await req.json();

    if (!id) {
      return new Response(
        JSON.stringify({ message: "Booking ID is required" }),
        {
          status: 400,
        }
      );
    }

    if (!status) {
      return new Response(JSON.stringify({ message: "Status is required" }), {
        status: 400,
      });
    }

    // Connect to MongoDB
    await connectToMongoDb();

    // Update the booking status
    const updatedBooking = await Booking.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedBooking) {
      return new Response(JSON.stringify({ message: "Booking not found" }), {
        status: 404,
      });
    }

    // Return the updated booking as JSON response
    return new Response(
      JSON.stringify({
        message: "Booking status updated",
        data: updatedBooking,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating booking status:", error);
    return new Response(
      JSON.stringify({ error: "Failed to update booking status" }),
      { status: 500 }
    );
  }
}
