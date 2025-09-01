// api/conversations/create/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Conversation } from "@/models/Conversation";
import connectToMongoDb from "@/lib/MongoDB/ConnectToMongoDb";

export async function POST(req: NextRequest) {
  try {
    await connectToMongoDb();

    const {
      touristId,
      guideId,
      touristName,
      guideName,
      touristAvatar,
      guideAvatar,
    } = await req.json();
    console.log("Received data:", {
      touristId,
      guideId,
      touristName,
      guideName,
      touristAvatar,
      guideAvatar,
    });

    if (!touristId || !guideId || !touristName || !guideName) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if conversation already exists between these participants
    let existingConversation = await Conversation.findOne({
      "participants.tourist.id": touristId,
      "participants.guide.id": guideId,
    });

    if (existingConversation) {
      return NextResponse.json({
        success: true,
        conversation: existingConversation,
        message: "Existing conversation found",
      });
    }

    // Create new conversation
    const newConversation = new Conversation({
      participants: {
        tourist: {
          id: touristId,
          name: touristName,
          avatar: touristAvatar || "",
        },
        guide: {
          id: guideId,
          name: guideName,
          avatar: guideAvatar || "",
        },
      },
      unreadCount: {
        tourist: 0,
        guide: 0,
      },
      isActive: true,
    });

    const savedConversation = await newConversation.save();

    return NextResponse.json({
      success: true,
      conversation: savedConversation,
      message: "New conversation created",
    });
  } catch (error: any) {
    console.error("Error creating conversation:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to create conversation",
      },
      { status: 500 }
    );
  }
}
