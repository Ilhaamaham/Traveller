// app/messaging/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { SocketProvider } from "@/context/SocketContext";
import { Chat } from "@/components/messaging/Chat";

// Mock user data - replace with your actual user authentication
const MOCK_USERS = {
  tourist: {
    id: "tourist_123",
    type: "tourist" as const,
    name: "John Doe",
    email: "john@example.com",
  },
  guide: {
    id: "guide_456",
    type: "guide" as const,
    name: "Sarah Wilson",
    email: "sarah@example.com",
  },
};

interface Conversation {
  _id: string;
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
  updatedAt: Date;
}

export default function MessagingPage() {
  const searchParams = useSearchParams();
  const [currentUser, setCurrentUser] = useState<
    typeof MOCK_USERS.tourist | typeof MOCK_USERS.guide
  >(MOCK_USERS.tourist);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [loading, setLoading] = useState(false);

  // Handle URL parameters for direct conversation access
  useEffect(() => {
    const conversationId = searchParams?.get("conversationId");
    const guideId = searchParams?.get("guideId");
    const guideName = searchParams?.get("guideName");

    if (conversationId && guideId && guideName) {
      const directConversation: Conversation = {
        _id: conversationId,
        participants: {
          tourist: {
            id: currentUser.id,
            name: currentUser.name,
            avatar: "",
          },
          guide: {
            id: guideId,
            name: decodeURIComponent(guideName),
            avatar: "",
          },
        },
        unreadCount: {
          tourist: 0,
          guide: 0,
        },
        isActive: true,
        updatedAt: new Date(),
      };

      setSelectedConversation(directConversation);
    }
  }, [searchParams, currentUser.id, currentUser.name]);

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
  };

  const getOtherParticipant = (conversation: Conversation) => {
    if (currentUser.type === "tourist") {
      return {
        ...conversation.participants.guide,
        type: "guide" as const,
      };
    } else {
      return {
        ...conversation.participants.tourist,
        type: "tourist" as const,
      };
    }
  };

  // Mock function to switch between user types for testing
  const switchUserType = () => {
    setCurrentUser((prev) =>
      prev.type === "tourist" ? MOCK_USERS.guide : MOCK_USERS.tourist
    );
    setSelectedConversation(null);
  };

  // Function to refresh conversations (can be called from child components)
  const refreshConversations = () => {
    // This would typically trigger a refresh in ConversationList
    // For now, we'll just log it
    console.log("Refreshing conversations...");
  };

  return (
    <SocketProvider userId={currentUser.id} userType={currentUser.type}>
      <div className="min-h-screen bg-black">
        <div className="container mx-auto px-6 py-8">
          {/* Main messaging section */}
          <section className="mb-8">
            <div className="h-screen max-w-6xl mx-auto">
              {/* Chat Window */}
              <div className="h-full">
                {selectedConversation ? (
                  <Chat
                    conversationId={selectedConversation._id}
                    currentUser={currentUser}
                    otherUser={getOtherParticipant(selectedConversation)}
                    onMessageSent={refreshConversations}
                  />
                ) : (
                  <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 h-full flex items-center justify-center">
                    <div className="text-center px-8 py-12">
                      <div className="relative mb-8">
                        <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <svg
                            className="w-12 h-12 text-blue-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.418 8-9.821 8-1.171 0-2.293-.176-3.288-.49L2 21l1.69-5.909C2.935 13.764 2 11.969 2 10c0-4.418 4.418-8 9.821-8z"
                            />
                          </svg>
                        </div>
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full animate-pulse"></div>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-3 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                        Welcome to Messages
                      </h3>
                      <p className="text-gray-500 text-lg mb-6 leading-relaxed max-w-md mx-auto">
                        Select a conversation to start connecting with fellow
                        travelers and guides
                      </p>
                      <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                        <span>Ready to chat</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </SocketProvider>
  );
}
