// app/api/bookings/route.ts
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import Booking from "@/models/Booking"; // Adjust path as needed
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";

// Interface for the booking request body
interface BookingRequestBody {
  selectedGuide: {
    _id: string;
    user: {
      _id: string;
    };
  };
  selectedPackage: {
    id: number;
    name: string;
    pricePerDay: string;
    features: string[];
    price: string;
  };
  selectedTour: {
    id: number;
    title: string;
    image: string;
    basePrice: number;
    rating: number;
    minDays: number;
    maxDays: number;
    description: string;
    duration: string;
    price: string;
    pricePerDay: string;
  };
  pickupDuration: string;
  accommodation: string;
  mealPreference: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  pickupDetails: {
    fullName: string;
    phoneNumber: string;
    email: string;
    country: string;
    city: string;
    address: string;
    landmark?: string;
    motherLanguage: string;
    preferredLanguage: string;
    specialInstructions?: string;
  };
  touristId?: string; // If you have the tourist ID from session/auth
  groupSize?: number;
  specialRequests?: string;
}

// POST - Create a new booking
export async function POST(request: NextRequest) {
  try {
    await connectToMongoDb();

    const body: BookingRequestBody = await request.json();
    console.log("Booking request body:", body);

    // Validate required fields
    if (
      !body.selectedGuide?._id ||
      !body.selectedTour ||
      !body.selectedPackage
    ) {
      console.log("Missing required booking information:");
      console.log("Selected Guide:", body.selectedGuide);
      console.log("Selected Tour:", body.selectedTour);
      console.log("Selected Package:", body.selectedPackage);
      return NextResponse.json(
        { error: "Missing required booking information" },
        { status: 400 }
      );
    }

    // Extract tourist ID (you might get this from session/auth)
    const touristId = body.touristId; // You'll need to implement auth to get this
    if (!touristId) {
      console.log("Tourist ID is missing in the booking request");
      return NextResponse.json(
        { error: "Tourist ID is required" },
        { status: 400 }
      );
    }

    // Validate ObjectIds
    if (
      !mongoose.Types.ObjectId.isValid(touristId) ||
      !mongoose.Types.ObjectId.isValid(body.selectedGuide._id)
    ) {
      console.log("Invalid ObjectId for tourist or guide:", {
        touristId,
        guideId: body.selectedGuide._id,
      });
      return NextResponse.json(
        { error: "Invalid user or guide ID" },
        { status: 400 }
      );
    }

    // Create booking document
    const bookingData = {
      tourist: touristId,
      guide: body.selectedGuide._id,
      selectedTour: {
        id: body.selectedTour.id,
        title: body.selectedTour.title,
        image: body.selectedTour.image,
        basePrice: body.selectedTour.basePrice,
        rating: body.selectedTour.rating,
        minDays: body.selectedTour.minDays,
        maxDays: body.selectedTour.maxDays,
        description: body.selectedTour.description,
        duration: body.selectedTour.duration,
        price: body.selectedTour.price,
        pricePerDay: body.selectedTour.pricePerDay,
      },
      selectedPackage: {
        id: body.selectedPackage.id,
        name: body.selectedPackage.name,
        pricePerDay: body.selectedPackage.pricePerDay,
        features: body.selectedPackage.features,
        price: body.selectedPackage.price,
      },
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
      accommodation: body.accommodation,
      mealPreference: body.mealPreference,
      pickupDuration: body.pickupDuration,
      pickupDetails: {
        fullName: body.pickupDetails.fullName,
        phoneNumber: body.pickupDetails.phoneNumber,
        email: body.pickupDetails.email,
        country: body.pickupDetails.country,
        city: body.pickupDetails.city,
        address: body.pickupDetails.address,
        landmark: body.pickupDetails.landmark || "",
        motherLanguage: body.pickupDetails.motherLanguage,
        preferredLanguage: body.pickupDetails.preferredLanguage,
        specialInstructions: body.pickupDetails.specialInstructions || "",
      },
      totalAmount: body.totalAmount,
      groupSize: body.groupSize || 1,
      specialRequests: body.specialRequests || "",
      status: "pending",
      paymentStatus: "pending",
    };

    // Create new booking
    const booking = new Booking(bookingData);
    const savedBooking = await booking.save();

    // Populate the saved booking with guide and tourist details
    await savedBooking.populate([
      {
        path: "guide",
        populate: {
          path: "user",
          select: "name email phone avatar",
        },
      },
      {
        path: "tourist",
        select: "name email phone avatar",
      },
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Booking created successfully",
        booking: savedBooking,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Booking creation error:", error);

    // Handle validation errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map(
        (err: any) => err.message
      );
      console.log("Validation errors:", validationErrors);
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validationErrors,
        },
        { status: 400 }
      );
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return NextResponse.json(
        {
          error: "Booking with these details already exists",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: "Internal server error",
        message: error.message,
      },
      { status: 500 }
    );
  }
}
