import React from "react";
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
  conversations: Conversation[];
  onSelectConversation: (conversation: Conversation) => void | Promise<void>;
  selectedConversationId?: string;
  currentUserId: string;
  loading?: boolean;
}

const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  onSelectConversation,
  selectedConversationId,
  currentUserId,
  loading = false,
}) => {
  const truncateMessage = (message: string, maxLength: number = 30) => {
    return message.length > maxLength
      ? `${message.substring(0, maxLength)}...`
      : message;
  };

  if (conversations.length === 0) {
    return (
      <div className="h-full flex flex-col bg-white">
        <div className="flex-shrink-0 bg-gradient-to-r from-gray-600 to-gray-700 p-3 sm:p-4">
          <h3 className="text-base sm:text-lg font-bold text-white">
            Conversations
          </h3>
          <p className="text-gray-200 text-xs mt-1">Your message history</p>
        </div>
        <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 p-4">
          <div className="text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-gray-100 to-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <svg
                className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.418 8-9.821 8-1.171 0-2.293-.176-3.288-.49L2 21l1.69-5.909C2.935 13.764 2 11.969 2 10c0-4.418 4.418-8 9.821-8 5.403 0 9.821 3.582 9.821 8z"
                />
              </svg>
            </div>
            <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
              No Conversations Yet
            </h4>
            <p className="text-xs sm:text-sm text-gray-500 max-w-xs px-4">
              When tourists message you, their conversations will appear here
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              Conversations
            </h3>
            <p className="text-gray-200 text-xs mt-1">
              {conversations.length} active chat
              {conversations.length !== 1 ? "s" : ""}
            </p>
          </div>
          {loading && (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-2 border-white border-t-transparent"></div>
              <span className="text-xs text-gray-200 hidden sm:inline">
                Updating...
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Conversations List - Scrollable */}
      <div className="flex-1 overflow-y-auto bg-gray-50/50">
        {conversations.map((conversation, index) => {
          const tourist = conversation.participants.tourist;
          const unreadCount = conversation.unreadCount.guide;
          const isSelected = selectedConversationId === conversation._id;

          return (
            <div
              key={conversation._id}
              onClick={() => onSelectConversation(conversation)}
              className={`relative p-3 sm:p-4 border-b border-gray-100 cursor-pointer transition-all duration-200 ${
                isSelected
                  ? "bg-gradient-to-r from-indigo-50 to-purple-50 border-r-4 border-indigo-500 shadow-sm"
                  : "hover:bg-white hover:shadow-sm active:bg-gray-50"
              } ${loading && isSelected ? "opacity-50" : ""}`}
              style={{
                animationDelay: `${index * 50}ms`,
              }}
            >
              <div className="flex items-center space-x-2 sm:space-x-3">
                {/* Enhanced Avatar */}
                <div className="flex-shrink-0 relative">
                  <div
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shadow-lg ${
                      isSelected
                        ? "bg-gradient-to-br from-indigo-500 to-purple-600"
                        : "bg-gradient-to-br from-gray-400 to-gray-500"
                    }`}
                  >
                    <span className="text-white font-bold text-sm sm:text-base">
                      {tourist.name.charAt(0).toUpperCase() || "T"}
                    </span>
                  </div>
                  {/* Online indicator */}
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-4 sm:h-4 bg-green-400 rounded-full border-2 border-white shadow-sm"></div>
                  {/* Unread indicator */}
                  {unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] sm:min-w-[20px] sm:h-[20px] bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
                      <span className="text-xs font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Name and Time */}
                  <div className="flex items-center justify-between mb-1">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isSelected ? "text-indigo-900" : "text-gray-900"
                      }`}
                    >
                      {tourist.name}
                    </p>
                    {conversation.lastMessage && (
                      <span
                        className={`text-xs ${
                          isSelected ? "text-indigo-600" : "text-gray-500"
                        }`}
                      >
                        {format(
                          new Date(conversation.lastMessage.timestamp),
                          "HH:mm"
                        )}
                      </span>
                    )}
                  </div>

                  {/* Tourist Badge */}
                  <div className="flex items-center space-x-2 mb-1 sm:mb-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium ${
                        isSelected
                          ? "bg-indigo-100 text-indigo-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      <svg
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                      </svg>
                      Tourist
                    </span>
                  </div>

                  {/* Last Message */}
                  {conversation.lastMessage && (
                    <p
                      className={`text-xs sm:text-sm truncate ${
                        isSelected ? "text-indigo-700" : "text-gray-600"
                      }`}
                    >
                      {conversation.lastMessage.senderId === currentUserId && (
                        <span className="font-medium">You: </span>
                      )}
                      {truncateMessage(
                        conversation.lastMessage.content,
                        typeof window !== "undefined" && window.innerWidth < 640
                          ? 25
                          : 35
                      )}
                    </p>
                  )}
                </div>
              </div>

              {/* Loading overlay for selected conversation */}
              {loading && isSelected && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-2 border-indigo-500 border-t-transparent"></div>
                    <span className="text-xs text-indigo-600 font-medium">
                      Loading...
                    </span>
                  </div>
                </div>
              )}

              {/* Selection Indicator */}
              {isSelected && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500 to-purple-600 rounded-r"></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ConversationList;
