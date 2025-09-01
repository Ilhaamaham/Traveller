// components/guide/MessagingSection.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "../../GuideContext";
import ConversationList from "./ConversationList";
import ChatWindow from "./ChatWindow";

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

const MessagingSection: React.FC = () => {
  const { guide } = useApp();
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAsRead, setMarkingAsRead] = useState(false);

  useEffect(() => {
    if (guide?._id) {
      fetchConversations();
    }
  }, [guide]);

  const fetchConversations = async () => {
    try {
      const response = await fetch(
        `/api/conversations?userId=${guide._id}&userType=guide`
      );
      const data = await response.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Error fetching conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const markMessagesAsRead = async (conversationId: string) => {
    if (!guide?._id || markingAsRead) return;

    try {
      setMarkingAsRead(true);

      const response = await fetch("/api/messages/mark-read", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversationId,
          userId: guide._id,
          userType: "guide",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to mark messages as read");
      }

      // Update the local state to reflect the read status
      setConversations((prevConversations) =>
        prevConversations.map((conv) =>
          conv._id === conversationId
            ? { ...conv, unreadCount: { ...conv.unreadCount, guide: 0 } }
            : conv
        )
      );
    } catch (error) {
      console.error("Error marking messages as read:", error);
    } finally {
      setMarkingAsRead(false);
    }
  };

  const handleSelectConversation = async (conversation: Conversation) => {
    setSelectedConversation(conversation);

    // Mark messages as read if there are unread messages for the guide
    if (conversation.unreadCount.guide > 0) {
      await markMessagesAsRead(conversation._id);
    }
  };

  const getOtherParticipant = (conversation: Conversation) => {
    return {
      ...conversation.participants.tourist,
      type: "tourist" as const,
    };
  };

  // Function to refresh conversations (can be called from child components)
  const refreshConversations = () => {
    fetchConversations();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-2">Loading messages...</span>
      </div>
    );
  }

  return (
    <section className="mb-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Messages & Disputes
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Conversations List */}
        <div className="lg:col-span-1">
          <ConversationList
            conversations={conversations}
            onSelectConversation={handleSelectConversation}
            selectedConversationId={selectedConversation?._id}
            currentUserId={guide?._id}
            loading={markingAsRead}
          />
        </div>

        {/* Chat Window */}
        <div className="lg:col-span-2">
          {selectedConversation ? (
            <ChatWindow
              conversationId={selectedConversation._id}
              currentUser={{
                id: guide._id,
                type: "guide",
                name: guide.name,
              }}
              otherUser={getOtherParticipant(selectedConversation)}
              onMessageSent={refreshConversations}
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
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.418 8-9.821 8-1.171 0-2.293-.176-3.288-.49L2 21l1.69-5.909C2.935 13.764 2 11.969 2 10c0-4.418 4.418-8 9.821-8z"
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
    </section>
  );
};

export default MessagingSection;
