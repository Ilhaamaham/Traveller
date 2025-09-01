import { NextApiRequest, NextApiResponse } from "next";
import crypto from "crypto";
import connect from "@/lib/MongoDB/ConnectToMongoDb";
import Payment from "@/models/Payment";
import Booking from "@/models/Booking";

export async function POST(req: NextApiRequest, res: NextApiResponse) {
  try {
    await connect(); // Connect to MongoDB

    const {
      merchant_id,
      order_id,
      payment_id,
      status_code,
      md5sig,
      amount,
      currency,
    } = req.body;

    // Verify the PayHere signature
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET!;
    const hashedSecret = crypto
      .createHash("md5")
      .update(merchantSecret)
      .digest("hex")
      .toUpperCase();
    const amountFormatted = parseFloat(amount).toFixed(2);
    const localSignature = crypto
      .createHash("md5")
      .update(
        `${merchant_id}${order_id}${amountFormatted}${currency}${status_code}${hashedSecret}`
      )
      .digest("hex")
      .toUpperCase();

    if (localSignature !== md5sig) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid signature" });
    }

    // Find the payment
    const payment = await Payment.findOne({ orderId: order_id });
    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment not found" });
    }

    // Update payment status based on PayHere status_code
    let paymentStatus: string;
    let bookingStatus: string;

    switch (parseInt(status_code)) {
      case 2: // Success
        paymentStatus = "completed";
        bookingStatus = "confirmed";
        break;
      case 0: // Pending
        paymentStatus = "pending";
        bookingStatus = "pending";
        break;
      case -1: // Cancelled
        paymentStatus = "failed";
        bookingStatus = "cancelled";
        break;
      case -2: // Failed
        paymentStatus = "failed";
        bookingStatus = "cancelled";
        break;
      case -3: // Refunded
        paymentStatus = "refunded";
        bookingStatus = "cancelled";
        break;
      default:
        paymentStatus = "pending";
        bookingStatus = "pending";
    }

    // Update payment
    payment.paymentId = payment_id;
    payment.status = paymentStatus;
    await payment.save();

    // Update booking
    const booking = await Booking.findById(payment.booking);
    if (booking) {
      booking.paymentStatus =
        paymentStatus === "completed" ? "paid" : paymentStatus;
      booking.status = bookingStatus;
      await booking.save();
    }

    return res
      .status(200)
      .json({ success: true, message: "Payment processed" });
  } catch (error) {
    console.error("PayHere notification error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}
