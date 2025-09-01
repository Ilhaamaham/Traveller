import { NextRequest } from "next/server";
import { Server } from "socket.io";
import { createServer } from "http";

// This is a simplified example - you'll need to set up a separate server
// or use a service like Railway, Vercel doesn't support Socket.IO directly

let io: Server;

export async function GET(request: NextRequest) {
  if (!io) {
    const httpServer = createServer();
    io = new Server(httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:4000",
        methods: ["GET", "POST"],
      },
    });

    io.on("connection", (socket) => {
      const { userId, userType } = socket.handshake.query;

      console.log(`${userType} ${userId} connected:`, socket.id);

      // Join user to their own room for direct messaging
      socket.join(`user-${userId}`);

      // Join conversation
      socket.on("join-conversation", (conversationId) => {
        socket.join(`conversation-${conversationId}`);
      });

      // Handle sending messages
      socket.on("send-message", async (messageData) => {
        try {
          // Save message to database
          const message = await saveMessage(messageData);

          // Emit to conversation room
          io.to(`conversation-${messageData.conversationId}`).emit(
            "message-received",
            message
          );
        } catch (error) {
          socket.emit("error", { message: "Failed to send message" });
        }
      });

      // Handle marking messages as read
      socket.on("mark-read", async (conversationId, userId) => {
        await markMessagesAsRead(conversationId, userId);
        io.to(`conversation-${conversationId}`).emit(
          "messages-marked-read",
          conversationId,
          userId
        );
      });

      // Handle typing indicators
      socket.on("typing", (conversationId, userId, isTyping) => {
        socket
          .to(`conversation-${conversationId}`)
          .emit("user-typing", conversationId, userId, isTyping);
      });

      socket.on("disconnect", () => {
        console.log(`${userType} ${userId} disconnected`);
      });
    });

    httpServer.listen(3001);
  }

  return new Response("Socket.IO server running");
}

// Helper functions (implement based on your database)
async function saveMessage(messageData: any) {
  // Implementation depends on your database
  // Return saved message with _id and timestamp
}

async function markMessagesAsRead(conversationId: string, userId: string) {
  // Mark messages as read in database
}
