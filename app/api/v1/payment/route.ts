import crypto from "crypto";
import connect from "@/lib/MongoDB/ConnectToMongoDb";
import Booking from "@/models/Booking";
import Payment from "@/models/Payment";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    await connect(); // Connect to MongoDB

    // Get session
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Parse body
    const body = await req.json();
    const {
      selectedGuide,
      selectedPackage,
      selectedTour,
      pickupDuration,
      accommodation,
      mealPreference,
      startDate,
      endDate,
      totalAmount,
      pickupDetails,
      touristId,
    } = body;

    // Validate required fields
    if (
      !selectedGuide ||
      !selectedPackage ||
      !selectedTour ||
      !pickupDuration ||
      !accommodation ||
      !mealPreference ||
      !startDate ||
      !endDate ||
      !totalAmount ||
      !pickupDetails ||
      !touristId
    ) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Create booking
    const bookingData = {
      tourist: touristId,
      guide: selectedGuide._id,
      selectedTour: {
        id: selectedTour.id,
        title: selectedTour.title,
        image: selectedTour.image,
        basePrice: selectedTour.basePrice,
        rating: selectedTour.rating,
        minDays: selectedTour.minDays,
        maxDays: selectedTour.maxDays,
        description: selectedTour.description,
        duration: selectedTour.duration,
        price: selectedTour.price,
        pricePerDay: selectedTour.pricePerDay,
      },
      selectedPackage: {
        id: selectedPackage.id,
        name: selectedPackage.name,
        pricePerDay: selectedPackage.pricePerDay,
        features: selectedPackage.features,
        price: selectedPackage.price,
      },
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      accommodation,
      mealPreference,
      pickupDuration,
      pickupDetails: {
        fullName: pickupDetails.fullName,
        phoneNumber: pickupDetails.phoneNumber,
        email: pickupDetails.email,
        country: pickupDetails.country,
        city: pickupDetails.city,
        address: pickupDetails.address,
        landmark: pickupDetails.landmark || "",
        motherLanguage: pickupDetails.motherLanguage,
        preferredLanguage: pickupDetails.preferredLanguage,
        specialInstructions: pickupDetails.specialInstructions || "",
      },
      totalAmount,
      groupSize: body.groupSize || 1,
      specialRequests: body.specialRequests || "",
      status: "pending",
      paymentStatus: "pending",
      paymentId: "",
      payment: null,
    };

    const booking = new Booking(bookingData);
    await booking.save();

    // Create payment
    const orderId = `ORDER_${booking._id}_${Date.now()}`;
    const payment = new Payment({
      booking: booking._id,
      merchantId: process.env.NEXT_PUBLIC_PAYHERE_MERCHANT_ID,
      orderId,
      paymentId: "",
      amount: totalAmount,
      currency: "LKR",
      status: "pending",
    });

    await payment.save();

    // Generate PayHere hash
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET!;
    const hashedSecret = crypto
      .createHash("md5")
      .update(merchantSecret)
      .digest("hex")
      .toUpperCase();
    const amountFormatted = Number(totalAmount).toFixed(2);
    const hashString = `${process.env.NEXT_PUBLIC_PAYHERE_MERCHANT_ID}${orderId}${amountFormatted}LKR${hashedSecret}`;
    const hash = crypto
      .createHash("md5")
      .update(hashString)
      .digest("hex")
      .toUpperCase();

    // Update booking with payment reference
    booking.payment = payment._id;
    booking.paymentId = orderId;
    await booking.save();

    // PayHere payment data
    const payhereData = {
      sandbox: true, // Use sandbox mode for testing
      merchant_id: process.env.NEXT_PUBLIC_PAYHERE_MERCHANT_ID,
      return_url: process.env.NEXT_PUBLIC_PAYHERE_RETURN_URL,
      cancel_url: process.env.NEXT_PUBLIC_PAYHERE_CANCEL_URL,
      notify_url: process.env.NEXT_PUBLIC_PAYHERE_NOTIFY_URL,
      order_id: orderId,
      items: `${selectedTour.title} - ${selectedPackage.name}`,
      amount: amountFormatted,
      currency: "LKR",
      first_name: pickupDetails.fullName.split(" ")[0],
      last_name: pickupDetails.fullName.split(" ").slice(1).join(" ") || "N/A",
      email: pickupDetails.email,
      phone: pickupDetails.phoneNumber,
      address: pickupDetails.address,
      city: pickupDetails.city,
      country: pickupDetails.country,
      hash,
    };

    return NextResponse.json({ success: true, payhereData }, { status: 200 });
  } catch (error) {
    console.error("PayHere initialization error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
