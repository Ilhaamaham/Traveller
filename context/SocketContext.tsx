// context/SocketContext.tsx
"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import io, { Socket } from "socket.io-client";
interface MessageData {
  _id: string;
  conversationId: string;
  senderId: string;
  senderType: "tourist" | "guide";
  receiverId: string;
  receiverType: "tourist" | "guide";
  content: string;
  messageType: "text" | "image" | "file";
  timestamp: Date;
  isRead: boolean;
}

interface TypingUser {
  userId: string;
  userName: string;
  isTyping: boolean;
}

interface SocketContextType {
  socket: typeof Socket | null;
  isConnected: boolean;
  sendMessage: (data: {
    conversationId: string;
    senderId: string;
    senderType: "tourist" | "guide";
    receiverId: string;
    receiverType: "tourist" | "guide";
    content: string;
    messageType?: "text" | "image" | "file";
  }) => void;
  joinConversation: (conversationId: string) => void;
  markAsRead: (data: {
    conversationId: string;
    userId: string;
    userType: "tourist" | "guide";
  }) => void;
  startTyping: (data: {
    conversationId: string;
    userId: string;
    userName: string;
  }) => void;
  stopTyping: (data: { conversationId: string; userId: string }) => void;
  onNewMessage: (callback: (message: MessageData) => void) => void;
  onTyping: (callback: (data: TypingUser) => void) => void;
  onMessagesRead: (
    callback: (data: { conversationId: string; readBy: string }) => void
  ) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
  children: ReactNode;
  userId?: string;
  userType?: "tourist" | "guide";
}

export const SocketProvider: React.FC<SocketProviderProps> = ({
  children,
  userId,
  userType,
}) => {
  const [socket, setSocket] = useState<typeof Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!userId || !userType) return;

    const socketInstance = io(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4000",
      {
        path: "/api/socketio",
      }
    );

    socketInstance.on("connect", () => {
      console.log("Connected to server");
      setIsConnected(true);

      // Join with user info
      socketInstance.emit("join", { userId, userType });
    });

    socketInstance.on("disconnect", () => {
      console.log("Disconnected from server");
      setIsConnected(false);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.close();
    };
  }, [userId, userType]);

  const sendMessage = (data: {
    conversationId: string;
    senderId: string;
    senderType: "tourist" | "guide";
    receiverId: string;
    receiverType: "tourist" | "guide";
    content: string;
    messageType?: "text" | "image" | "file";
  }) => {
    if (socket) {
      socket.emit("send_message", data);
    }
  };

  const joinConversation = (conversationId: string) => {
    if (socket) {
      socket.emit("join_conversation", conversationId);
    }
  };

  const markAsRead = (data: {
    conversationId: string;
    userId: string;
    userType: "tourist" | "guide";
  }) => {
    if (socket) {
      socket.emit("mark_as_read", data);
    }
  };

  const startTyping = (data: {
    conversationId: string;
    userId: string;
    userName: string;
  }) => {
    if (socket) {
      socket.emit("typing_start", data);
    }
  };

  const stopTyping = (data: { conversationId: string; userId: string }) => {
    if (socket) {
      socket.emit("typing_stop", data);
    }
  };

  const onNewMessage = (callback: (message: MessageData) => void) => {
    if (socket) {
      socket.on("new_message", callback);
      return () => socket.off("new_message", callback);
    }
  };

  const onTyping = (callback: (data: TypingUser) => void) => {
    if (socket) {
      socket.on("user_typing", callback);
      return () => socket.off("user_typing", callback);
    }
  };

  const onMessagesRead = (
    callback: (data: { conversationId: string; readBy: string }) => void
  ) => {
    if (socket) {
      socket.on("messages_read", callback);
      return () => socket.off("messages_read", callback);
    }
  };

  const value: SocketContextType = {
    socket,
    isConnected,
    sendMessage,
    joinConversation,
    markAsRead,
    startTyping,
    stopTyping,
    onNewMessage,
    onTyping,
    onMessagesRead,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};

export const useSocket = (): SocketContextType => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};
