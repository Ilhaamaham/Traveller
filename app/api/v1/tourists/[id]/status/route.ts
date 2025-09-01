import User from "@/models/User";
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";
import { NextResponse } from "next/server";

export const PATCH = async (
  request: Request,
  { params }: { params: { id: string } }
) => {
  try {
    await connectToMongoDb();

    const { id } = params;
    const { isActive } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: "Tourist ID is required" },
        { status: 400 }
      );
    }

    const tourist = await User.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    );

    if (!tourist) {
      return NextResponse.json(
        { message: "Tourist not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Tourist status updated", tourist },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating tourist status:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
};
