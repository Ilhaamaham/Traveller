// app/api/messages/send/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Message } from "@/models/Message";
import { Conversation } from "@/models/Conversation";
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDb();

    const messageData = await request.json();

    const {
      conversationId,
      senderId,
      senderType,
      receiverId,
      receiverType,
      content,
      messageType = "text",
    } = messageData;

    // Validate required fields
    if (!conversationId || !senderId || !receiverId || !content) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Create new message
    const newMessage = new Message({
      conversationId,
      senderId,
      senderType,
      receiverId,
      receiverType,
      content,
      messageType,
      timestamp: new Date(),
      isRead: false,
    });

    const savedMessage = await newMessage.save();

    // Update conversation with last message
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: {
        content,
        senderId,
        timestamp: savedMessage.timestamp,
      },
      updatedAt: new Date(),
      // Increment unread count for receiver
      $inc: {
        [`unreadCount.${receiverType}`]: 1,
      },
    });

    return NextResponse.json({
      success: true,
      message: savedMessage,
    });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
