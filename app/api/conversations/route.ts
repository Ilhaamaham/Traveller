// app/api/conversations/route.ts
import { NextRequest, NextResponse } from "next/server";

import { Conversation } from "@/models/Conversation";
import { Message } from "@/models/Message";
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDb();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const userType = searchParams.get("userType") as "tourist" | "guide";

    if (!userId || !userType) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    const conversations = await Conversation.find({
      [`participants.${userType}.id`]: userId,
      isActive: true,
    }).sort({ updatedAt: -1 });

    return NextResponse.json({ conversations });
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDb();

    const { tourist, guide } = await request.json();

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      "participants.tourist.id": tourist.id,
      "participants.guide.id": guide.id,
    });

    if (!conversation) {
      conversation = new Conversation({
        participants: { tourist, guide },
        unreadCount: { tourist: 0, guide: 0 },
        isActive: true,
      });
      await conversation.save();
    }

    return NextResponse.json({ conversation });
  } catch (error) {
    console.error("Error creating conversation:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
