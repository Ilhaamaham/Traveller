// models/Message.ts
import { Schema, model, models, Document } from "mongoose";

export interface IMessage extends Document {
  conversationId: string;
  senderId: string;
  senderType: "tourist" | "guide";
  receiverId: string;
  receiverType: "tourist" | "guide";
  content: string;
  messageType: "text" | "image" | "file";
  timestamp: Date;
  isRead: boolean;
  editedAt?: Date;
  deletedAt?: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    conversationId: {
      type: String,
      required: true,
      index: true,
    },
    senderId: {
      type: String,
      required: true,
    },
    senderType: {
      type: String,
      enum: ["tourist", "guide"],
      required: true,
    },
    receiverId: {
      type: String,
      required: true,
    },
    receiverType: {
      type: String,
      enum: ["tourist", "guide"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    messageType: {
      type: String,
      enum: ["text", "image", "file"],
      default: "text",
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    editedAt: Date,
    deletedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient querying
messageSchema.index({ conversationId: 1, timestamp: -1 });
messageSchema.index({ senderId: 1, receiverId: 1 });

export const Message =
  models.Message || model<IMessage>("Message", messageSchema);
