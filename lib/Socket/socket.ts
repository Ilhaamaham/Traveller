// lib/socket.ts
import { Server as NetServer } from "http";
import { NextApiResponse } from "next";
import { Server as SocketIOServer } from "socket.io";
import { Message } from "@/models/Message";
import { Conversation } from "@/models/Conversation";
import connectToMongoDb from "../MongoDB/ConnectToMongoDb";

export type NextApiResponseServerIO = NextApiResponse & {
  socket: {
    server: NetServer & {
      io: SocketIOServer;
    };
  };
};

export interface SocketUser {
  userId: string;
  userType: "tourist" | "guide";
  socketId: string;
}

// Store active users
const activeUsers = new Map<string, SocketUser>();

export const initializeSocket = (server: NetServer) => {
  const io = new SocketIOServer(server, {
    path: "/api/socketio",
    cors: {
      origin: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // User joins with their info
    socket.on(
      "join",
      ({
        userId,
        userType,
      }: {
        userId: string;
        userType: "tourist" | "guide";
      }) => {
        activeUsers.set(userId, { userId, userType, socketId: socket.id });
        socket.join(userId);
        console.log(`${userType} ${userId} joined`);
      }
    );

    // Join conversation room
    socket.on("join_conversation", (conversationId: string) => {
      socket.join(conversationId);
      console.log(`Socket ${socket.id} joined conversation ${conversationId}`);
    });

    // Handle sending messages
    socket.on(
      "send_message",
      async (data: {
        conversationId: string;
        senderId: string;
        senderType: "tourist" | "guide";
        receiverId: string;
        receiverType: "tourist" | "guide";
        content: string;
        messageType?: "text" | "image" | "file";
      }) => {
        try {
          await connectToMongoDb();

          // Create new message
          const message = new Message({
            conversationId: data.conversationId,
            senderId: data.senderId,
            senderType: data.senderType,
            receiverId: data.receiverId,
            receiverType: data.receiverType,
            content: data.content,
            messageType: data.messageType || "text",
            timestamp: new Date(),
            isRead: false,
          });

          const savedMessage = await message.save();

          // Update conversation
          await Conversation.findByIdAndUpdate(data.conversationId, {
            lastMessage: {
              content: data.content,
              senderId: data.senderId,
              timestamp: new Date(),
            },
            $inc: {
              [`unreadCount.${data.receiverType}`]: 1,
            },
          });

          // Emit to conversation room
          io.to(data.conversationId).emit("new_message", {
            _id: savedMessage._id,
            conversationId: savedMessage.conversationId,
            senderId: savedMessage.senderId,
            senderType: savedMessage.senderType,
            receiverId: savedMessage.receiverId,
            receiverType: savedMessage.receiverType,
            content: savedMessage.content,
            messageType: savedMessage.messageType,
            timestamp: savedMessage.timestamp,
            isRead: savedMessage.isRead,
          });

          // Emit to receiver if online
          const receiver = activeUsers.get(data.receiverId);
          if (receiver) {
            io.to(receiver.socketId).emit("conversation_update", {
              conversationId: data.conversationId,
              lastMessage: {
                content: data.content,
                senderId: data.senderId,
                timestamp: new Date(),
              },
            });
          }
        } catch (error) {
          console.error("Error sending message:", error);
          socket.emit("message_error", { error: "Failed to send message" });
        }
      }
    );

    // Handle message read status
    socket.on(
      "mark_as_read",
      async (data: {
        conversationId: string;
        userId: string;
        userType: "tourist" | "guide";
      }) => {
        try {
          await connectToMongoDb();

          // Mark messages as read
          await Message.updateMany(
            {
              conversationId: data.conversationId,
              receiverId: data.userId,
              isRead: false,
            },
            { isRead: true }
          );

          // Reset unread count
          await Conversation.findByIdAndUpdate(data.conversationId, {
            [`unreadCount.${data.userType}`]: 0,
          });

          // Emit to conversation room
          io.to(data.conversationId).emit("messages_read", {
            conversationId: data.conversationId,
            readBy: data.userId,
          });
        } catch (error) {
          console.error("Error marking messages as read:", error);
        }
      }
    );

    // Handle typing indicator
    socket.on(
      "typing_start",
      (data: { conversationId: string; userId: string; userName: string }) => {
        socket.to(data.conversationId).emit("user_typing", {
          userId: data.userId,
          userName: data.userName,
          isTyping: true,
        });
      }
    );

    socket.on(
      "typing_stop",
      (data: { conversationId: string; userId: string }) => {
        socket.to(data.conversationId).emit("user_typing", {
          userId: data.userId,
          isTyping: false,
        });
      }
    );

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);

      // Remove from active users
      for (const [userId, user] of activeUsers.entries()) {
        if (user.socketId === socket.id) {
          activeUsers.delete(userId);
          break;
        }
      }
    });
  });

  return io;
};
