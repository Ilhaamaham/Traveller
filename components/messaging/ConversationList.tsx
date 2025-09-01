// components/messaging/ConversationList.tsx
"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";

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

interface ConversationListProps {
  currentUser: {
    id: string;
    type: "tourist" | "guide";
    name: string;
  };
  onSelectConversation: (conversation: Conversation) => void | Promise<void>;
  selectedConversationId?: string;
  loading?: boolean;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  currentUser,
  onSelectConversation,
  selectedConversationId,
  loading = false,
}) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const response = await fetch(
          `/api/conversations?userId=${currentUser.id}&userType=${currentUser.type}`
        );
        const data = await response.json();
        setConversations(data.conversations || []);
      } catch (error) {
        console.error("Error loading conversations:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (currentUser?.id) {
      loadConversations();
    }
  }, [currentUser.id, currentUser.type]);

  const getOtherParticipant = (conversation: Conversation) => {
    return currentUser.type === "tourist"
      ? conversation.participants.guide
      : conversation.participants.tourist;
  };

  const getUnreadCount = (conversation: Conversation) => {
    return currentUser.type === "tourist"
      ? conversation.unreadCount.tourist
      : conversation.unreadCount.guide;
  };

  const truncateMessage = (message: string, maxLength: number = 40) => {
    return message.length > maxLength
      ? `${message.substring(0, maxLength)}...`
      : message;
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-lg h-full">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Conversations</h3>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="text-gray-500">Loading conversations...</span>
          </div>
        </div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg h-full">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Conversations</h3>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center text-gray-500">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.418 8-9.821 8-1.171 0-2.293-.176-3.288-.49L2 21l1.69-5.909C2.935 13.764 2 11.969 2 10c0-4.418 4.418-8 9.821-8 5.403 0 9.821 3.582 9.821 8z"
              />
            </svg>
            <p className="mt-2 text-sm">No conversations yet</p>
            <p className="mt-1 text-xs text-gray-400">
              Start chatting with{" "}
              {currentUser.type === "tourist" ? "guides" : "tourists"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg h-full">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Conversations</h3>
          {loading && (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          )}
        </div>
      </div>

      <div className="overflow-y-auto h-full">
        {conversations.map((conversation) => {
          const otherUser = getOtherParticipant(conversation);
          const unreadCount = getUnreadCount(conversation);
          const isSelected = selectedConversationId === conversation._id;

          return (
            <div
              key={conversation._id}
              onClick={() => onSelectConversation(conversation)}
              className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors relative ${
                isSelected ? "bg-blue-50 border-r-4 border-blue-500" : ""
              } ${loading && isSelected ? "opacity-50" : ""}`}
            >
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium">
                      {otherUser.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {otherUser.name}
                    </p>
                    <div className="flex items-center space-x-2">
                      {conversation.lastMessage && (
                        <p className="text-xs text-gray-500">
                          {format(
                            new Date(conversation.lastMessage.timestamp),
                            "HH:mm"
                          )}
                        </p>
                      )}
                      {unreadCount > 0 && (
                        <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-gray-500 capitalize">
                      {currentUser.type === "tourist" ? "Guide" : "Tourist"}
                    </p>
                  </div>

                  {conversation.lastMessage && (
                    <p className="text-sm text-gray-600 truncate mt-1">
                      {conversation.lastMessage.senderId === currentUser.id &&
                        "You: "}
                      {truncateMessage(conversation.lastMessage.content)}
                    </p>
                  )}
                </div>
              </div>

              {/* Loading overlay for selected conversation */}
              {loading && isSelected && (
                <div className="absolute inset-0 bg-white bg-opacity-50 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
