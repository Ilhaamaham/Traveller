// app/api/messages/mark-read/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Message } from "@/models/Message";
import { Conversation } from "@/models/Conversation";
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDb();

    const { conversationId, userId, userType } = await request.json();

    if (!conversationId || !userId || !userType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Mark all messages in the conversation as read for this user
    await Message.updateMany(
      {
        conversationId,
        receiverId: userId,
        isRead: false,
      },
      {
        isRead: true,
      }
    );

    // Reset unread count for this user in the conversation
    await Conversation.findByIdAndUpdate(conversationId, {
      $set: {
        [`unreadCount.${userType}`]: 0,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error marking messages as read:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
