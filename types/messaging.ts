export interface Message {
  _id: string;
  conversationId: string;
  senderId: string;
  senderType: "tourist" | "guide";
  content: string;
  messageType: "text" | "image" | "file";
  timestamp: Date;
  isRead: boolean;
  senderInfo: {
    name: string;
    avatar?: string;
  };
}

export interface Conversation {
  _id: string;
  touristId: string;
  guideId: string;
  bookingId?: string;
  lastMessage?: Message;
  lastActivity: Date;
  unreadCount: {
    tourist: number;
    guide: number;
  };
  participants: {
    tourist: {
      _id: string;
      name: string;
      avatar?: string;
    };
    guide: {
      _id: string;
      name: string;
      avatar?: string;
    };
  };
}

export interface SocketEvents {
  // Client to Server
  "join-conversation": (conversationId: string) => void;
  "send-message": (message: Omit<Message, "_id" | "timestamp">) => void;
  "mark-read": (conversationId: string, userId: string) => void;
  typing: (conversationId: string, userId: string, isTyping: boolean) => void;

  // Server to Client
  "message-received": (message: Message) => void;
  "message-sent": (message: Message) => void;
  "messages-marked-read": (conversationId: string, userId: string) => void;
  "user-typing": (
    conversationId: string,
    userId: string,
    isTyping: boolean
  ) => void;
  "user-online": (userId: string) => void;
  "user-offline": (userId: string) => void;
}
