import Guide from "@/models/Guide";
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

    const guide = await Guide.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    );

    if (!guide) {
      return NextResponse.json({ message: "Guide not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "Guide status updated", guide },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating guide status:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
};
