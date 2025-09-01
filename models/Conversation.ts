// models/Conversation.ts
import { Schema, model, models, Document } from "mongoose";

export interface IConversation extends Document {
  participants: {
    tourist: {
      id: string;
      name: string;
      avatar?: string;
    };
    guide: {
      id: string;
      name: string;
      avatar?: string;
    };
  };
  lastMessage?: {
    content: string;
    senderId: string;
    timestamp: Date;
  };
  unreadCount: {
    tourist: number;
    guide: number;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    participants: {
      tourist: {
        id: { type: String, required: true },
        name: { type: String, required: true },
        avatar: String,
      },
      guide: {
        id: { type: String, required: true },
        name: { type: String, required: true },
        avatar: String,
      },
    },
    lastMessage: {
      content: String,
      senderId: String,
      timestamp: Date,
    },
    unreadCount: {
      tourist: { type: Number, default: 0 },
      guide: { type: Number, default: 0 },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create unique index for participants
conversationSchema.index(
  {
    "participants.tourist.id": 1,
    "participants.guide.id": 1,
  },
  {
    unique: true,
  }
);

export const Conversation =
  models.Conversation ||
  model<IConversation>("Conversation", conversationSchema);
