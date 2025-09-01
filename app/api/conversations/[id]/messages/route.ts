// app/api/conversations/[id]/messages/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Message } from "@/models/Message";
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";

interface Context {
  params: {
    id: string;
  };
}

export async function GET(request: NextRequest, context: Context) {
  try {
    await connectToMongoDb();

    const conversationId = await context.params.id;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    const messages = await Message.find({
      conversationId,
      deletedAt: { $exists: false },
    })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Reverse to show oldest first
    messages.reverse();

    return NextResponse.json({
      messages,
      hasMore: messages.length === limit,
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
