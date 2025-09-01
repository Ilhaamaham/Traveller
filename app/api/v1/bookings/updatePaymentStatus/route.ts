import connect from "@/lib/MongoDB/ConnectToMongoDb";
import Booking from "@/models/Booking";
import Payment from "@/models/Payment";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { NextResponse } from "next/server";

export async function PUT(req: Request) {
  try {
    await connect(); // Connect to MongoDB

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { paymentId, bookingId, status } = await req.json();

    console.log(
      "Updating payment status for booking ID:",
      bookingId,
      paymentId,
      status
    );

    if (!paymentId || !bookingId || !status) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Find and update payment
    const payment = await Payment.findOne({ orderId: paymentId });
    if (!payment) {
      return NextResponse.json(
        { success: false, message: "Payment not found" },
        { status: 404 }
      );
    }

    payment.paymentId = paymentId;
    payment.status = status === "paid" ? "completed" : "failed";
    await payment.save();

    // Update booking
    const booking = await Booking.findById(payment.booking);
    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found" },
        { status: 404 }
      );
    }

    booking.paymentStatus = status;
    await booking.save();

    return NextResponse.json(
      { success: true, message: "Payment status updated" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Payment status update error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
