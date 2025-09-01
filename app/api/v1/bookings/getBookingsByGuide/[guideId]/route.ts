import mongoose from "mongoose";
import Booking from "@/models/Booking";
import Guide from "@/models/Guide";
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";
import { NextRequest, NextResponse } from "next/server";

// Constants
const ALLOWED_STATUSES = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
  "in-progress",
] as const;
const ALLOWED_PAYMENT_STATUSES = [
  "pending",
  "paid",
  "refunded",
  "partially-paid",
] as const;
const ALLOWED_SORT_FIELDS = [
  "createdAt",
  "updatedAt",
  "startDate",
  "endDate",
  "totalAmount",
  "status",
] as const;
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

// Types
type BookingStatus = (typeof ALLOWED_STATUSES)[number];
type PaymentStatus = (typeof ALLOWED_PAYMENT_STATUSES)[number];
type SortField = (typeof ALLOWED_SORT_FIELDS)[number];

interface BookingQueryParams {
  status?: BookingStatus;
  paymentStatus?: PaymentStatus;
  page?: string;
  limit?: string;
  sortBy?: SortField;
  sortOrder?: "asc" | "desc";
  startDate?: string;
  endDate?: string;
}

interface PaginationMetadata {
  currentPage: number;
  totalPages: number;
  totalBookings: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit: number;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
  error?: string;
}

interface BookingsResponseData {
  bookings: any[];
  pagination: PaginationMetadata;
}

interface RouteParams {
  params: {
    guideId: string;
  };
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<BookingsResponseData>>> {
  try {
    // Validate guideId
    const { guideId } = await params;
    if (!guideId || !mongoose.Types.ObjectId.isValid(guideId)) {
      return NextResponse.json(
        { success: false, message: "Invalid or missing Guide ID" },
        { status: 400 }
      );
    }

    // Connect to database
    await connectToMongoDb();

    // Verify guide exists
    const guide = await Guide.findOne({ user: guideId });
    if (!guide) {
      return NextResponse.json(
        { success: false, message: "Guide not found" },
        { status: 404 }
      );
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const queryParams: BookingQueryParams = {
      status: searchParams.get("status") as BookingStatus,
      paymentStatus: searchParams.get("paymentStatus") as PaymentStatus,
      startDate: searchParams.get("startDate") as string,
      endDate: searchParams.get("endDate") as string,
      page: searchParams.get("page") as string,
      limit: searchParams.get("limit") as string,
      sortBy: searchParams.get("sortBy") as SortField,
      sortOrder: searchParams.get("sortOrder") as "asc" | "desc",
    };

    // Build query
    const query: any = { guide: new mongoose.Types.ObjectId(guide._id) };

    // Filter by status
    if (queryParams.status && ALLOWED_STATUSES.includes(queryParams.status)) {
      query.status = queryParams.status;
    }

    // Filter by payment status
    if (
      queryParams.paymentStatus &&
      ALLOWED_PAYMENT_STATUSES.includes(queryParams.paymentStatus)
    ) {
      query.paymentStatus = queryParams.paymentStatus;
    }

    // Filter by date range
    if (queryParams.startDate || queryParams.endDate) {
      query.startDate = {};
      if (queryParams.startDate) {
        const start = new Date(queryParams.startDate);
        if (!isNaN(start.getTime())) {
          query.startDate.$gte = start;
        }
      }
      if (queryParams.endDate) {
        const end = new Date(queryParams.endDate);
        if (!isNaN(end.getTime())) {
          query.startDate.$lte = end;
        }
      }
      if (!Object.keys(query.startDate).length) {
        delete query.startDate;
      }
    }

    // Handle pagination and sorting
    const page = Math.max(
      DEFAULT_PAGE,
      parseInt(queryParams.page || String(DEFAULT_PAGE))
    );
    const limit = Math.max(
      1,
      Math.min(MAX_LIMIT, parseInt(queryParams.limit || String(DEFAULT_LIMIT)))
    );
    const sortBy =
      queryParams.sortBy && ALLOWED_SORT_FIELDS.includes(queryParams.sortBy)
        ? queryParams.sortBy
        : "createdAt";
    const sortOrder = queryParams.sortOrder === "asc" ? 1 : -1;
    const skip = (page - 1) * limit;

    // Execute query
    const [bookings, totalBookings] = await Promise.all([
      Booking.find(query)
        .populate({
          path: "tourist",
          select: "name email phone avatar",
          model: "User",
        })
        .populate({
          path: "guide",
          select:
            "user bio experience languages specializations hourlyRate rating location",
          populate: {
            path: "user",
            select: "name email phone avatar",
            model: "User",
          },
        })
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      Booking.countDocuments(query),
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalBookings / limit);
    const pagination: PaginationMetadata = {
      currentPage: page,
      totalPages,
      totalBookings,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      limit,
    };

    // Prepare response
    const responseData: BookingsResponseData = { bookings, pagination };
    const message =
      totalBookings === 0
        ? "No bookings found for this guide"
        : `Found ${bookings.length} bookings for guide`;

    return NextResponse.json(
      { success: true, data: responseData, message },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      `Error fetching bookings for guide ${params.guideId}:`,
      error
    );
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development"
            ? (error as Error).message
            : undefined,
      },
      { status: 500 }
    );
  }
}
