// app/messaging/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { SocketProvider } from "@/context/SocketContext";
import { ConversationList } from "@/components/messaging/ConversationList";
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
  const [currentUser, setCurrentUser] = useState<
    typeof MOCK_USERS.tourist | typeof MOCK_USERS.guide
  >(MOCK_USERS.tourist); // Default to tourist
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [showNewChat, setShowNewChat] = useState(false);

  // Mock function to switch between user types for testing
  const switchUserType = () => {
    setCurrentUser((prev) =>
      prev.type === "tourist" ? MOCK_USERS.guide : MOCK_USERS.tourist
    );
    setSelectedConversation(null);
  };

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setShowNewChat(false);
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

  return (
    <SocketProvider userId={currentUser.id} userType={currentUser.type}>
      <div className="h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8 h-full">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Logged in as:{" "}
                <span className="font-medium">{currentUser.name}</span> (
                {currentUser.type})
              </div>
              <button
                onClick={switchUserType}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Switch to {currentUser.type === "tourist" ? "Guide" : "Tourist"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
            {/* Conversations List */}
            <div className="lg:col-span-1">
              <ConversationList
                currentUser={currentUser}
                onSelectConversation={handleSelectConversation}
                selectedConversationId={selectedConversation?._id}
              />
            </div>

            {/* Chat Area */}
            <div className="lg:col-span-2">
              {selectedConversation ? (
                <Chat
                  conversationId={selectedConversation._id}
                  currentUser={currentUser}
                  otherUser={getOtherParticipant(selectedConversation)}
                />
              ) : (
                <div className="bg-white rounded-lg shadow-lg h-full flex items-center justify-center">
                  <div className="text-center">
                    <svg
                      className="mx-auto h-16 w-16 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.418 8-9.821 8-1.171 0-2.293-.176-3.288-.49L2 21l1.69-5.909C2.935 13.764 2 11.969 2 10c0-4.418 4.418-8 9.821-8 5.403 0 9.821 3.582 9.821 8z"
                      />
                    </svg>
                    <h3 className="mt-4 text-lg font-medium text-gray-900">
                      Select a conversation
                    </h3>
                    <p className="mt-2 text-gray-500">
                      Choose a conversation from the list to start messaging
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SocketProvider>
  );
}
