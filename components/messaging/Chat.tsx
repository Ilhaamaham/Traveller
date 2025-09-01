// components/messaging/Chat.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSocket } from "@/context/SocketContext";
import { format } from "date-fns";

interface Message {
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

interface ChatProps {
  conversationId: string;
  currentUser: {
    id: string;
    type: "tourist" | "guide";
    name: string;
  };
  otherUser: {
    id: string;
    type: "tourist" | "guide";
    name: string;
    avatar?: string;
  };
  onMessageSent?: () => void;
}

export const Chat: React.FC<ChatProps> = ({
  conversationId,
  currentUser,
  otherUser,
  onMessageSent,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const {
    sendMessage,
    joinConversation,
    markAsRead,
    startTyping,
    stopTyping,
    onNewMessage,
    onTyping,
    onMessagesRead,
    isConnected,
  } = useSocket();

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Load messages
  useEffect(() => {
    const loadMessages = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(
          `/api/conversations/${conversationId}/messages`
        );

        if (response.ok) {
          const data = await response.json();
          setMessages(data.messages || []);
        } else {
          // If conversation doesn't exist, create it first
          const createResponse = await fetch("/api/conversations/create", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              touristId:
                currentUser.type === "tourist" ? currentUser.id : otherUser.id,
              guideId:
                currentUser.type === "guide" ? currentUser.id : otherUser.id,
              touristName:
                currentUser.type === "tourist"
                  ? currentUser.name
                  : otherUser.name,
              guideName:
                currentUser.type === "guide"
                  ? currentUser.name
                  : otherUser.name,
              touristAvatar: "",
              guideAvatar: otherUser.avatar || "",
            }),
          });

          if (createResponse.ok) {
            const createData = await createResponse.json();
            console.log("Created new conversation:", createData.conversation);
          }
        }
      } catch (error) {
        console.error("Error loading messages:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (conversationId) {
      loadMessages();
      joinConversation(conversationId);
    }
  }, [conversationId, joinConversation, currentUser, otherUser]);

  // Mark messages as read when conversation is opened
  useEffect(() => {
    if (conversationId && currentUser.id) {
      markAsRead({
        conversationId,
        userId: currentUser.id,
        userType: currentUser.type,
      });
    }
  }, [conversationId, currentUser.id, currentUser.type, markAsRead]);

  // Socket event listeners
  useEffect(() => {
    const cleanup: (() => void)[] = [];

    // Listen for new messages
    const newMessageCleanup = onNewMessage((message: Message) => {
      setMessages((prev) => {
        const exists = prev.some((m) => m._id === message._id);
        if (exists) return prev;
        return [...prev, message];
      });

      if (message.senderId !== currentUser.id) {
        markAsRead({
          conversationId,
          userId: currentUser.id,
          userType: currentUser.type,
        });
      }
    });

    // Listen for typing
    const typingCleanup = onTyping((data) => {
      if (data.userId !== currentUser.id) {
        setIsTyping(data.isTyping);
        if (data.isTyping) {
          setTypingUser(data.userName);
        }
      }
    });

    // Listen for messages read
    const readCleanup = onMessagesRead((data) => {
      if (data.conversationId === conversationId) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.senderId === currentUser.id ? { ...msg, isRead: true } : msg
          )
        );
      }
    });

    return () => {
      cleanup.forEach((fn) => fn && fn());
    };
  }, [
    conversationId,
    currentUser.id,
    currentUser.type,
    onNewMessage,
    onTyping,
    onMessagesRead,
    markAsRead,
  ]);

  // Auto scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newMessage.trim() || isSending) return;

    setIsSending(true);

    try {
      const messageData = {
        conversationId,
        senderId: currentUser.id,
        senderType: currentUser.type,
        receiverId: otherUser.id,
        receiverType: otherUser.type,
        content: newMessage.trim(),
        messageType: "text" as const,
      };

      // Use socket for real-time messaging if available, fallback to API
      if (isConnected) {
        sendMessage(messageData);
      } else {
        // Fallback to API
        const response = await fetch("/api/messages/send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(messageData),
        });

        if (response.ok) {
          const data = await response.json();
          setMessages((prev) => [...prev, data.message]);
        }
      }

      setNewMessage("");

      // Call the callback to refresh conversations in parent
      if (onMessageSent) {
        onMessageSent();
      }

      // Stop typing
      stopTyping({
        conversationId,
        userId: currentUser.id,
      });
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsSending(false);
    }
  };

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);

    // Start typing indicator
    startTyping({
      conversationId,
      userId: currentUser.id,
      userName: currentUser.name,
    });

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping({
        conversationId,
        userId: currentUser.id,
      });
    }, 3000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20">
        <div className="flex flex-col items-center space-y-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-purple-500 rounded-full animate-spin animation-delay-150"></div>
          </div>
          <div className="text-center">
            <p className="text-lg font-medium text-gray-700 mb-2">
              Loading conversation...
            </p>
            <p className="text-sm text-gray-500">
              Connecting to secure messaging
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-28 flex flex-col  h-[500px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
      {/* Header */}
      <div className="relative px-6 py-5 bg-gradient-to-r from-white via-blue-50 to-indigo-50 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">
                  {otherUser.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div
                className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
                  isConnected ? "bg-emerald-400" : "bg-gray-400"
                }`}
              ></div>
            </div>
            <div>
              <h3 className="font-bold text-xl text-gray-800">
                {otherUser.name}
              </h3>
              <div className="flex items-center space-x-3 mt-1">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 capitalize">
                  <span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>
                  {otherUser.type}
                </span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                    isConnected
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full mr-2 ${
                      isConnected ? "bg-emerald-400" : "bg-red-400"
                    }`}
                  ></span>
                  {isConnected ? "Online" : "Offline"}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-2">
            <button className="p-2 hover:bg-white/50 rounded-full transition-colors duration-200">
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </button>
            <button className="p-2 hover:bg-white/50 rounded-full transition-colors duration-200">
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-gradient-to-b from-gray-50/50 to-white/50">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <div className="relative mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 via-purple-100 to-indigo-100 rounded-full flex items-center justify-center shadow-xl">
                <svg
                  className="w-10 h-10 text-blue-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.418 8-9.821 8-1.171 0-2.293-.176-3.288-.49L2 21l1.69-5.909C2.935 13.764 2 11.969 2 10c0-4.418 4.418-8 9.821-8 5.403 0 9.821 3.582 9.821 8z"
                  />
                </svg>
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full animate-bounce"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Start your conversation
            </h3>
            <p className="text-gray-500 text-lg leading-relaxed max-w-md">
              Send your first message to{" "}
              <span className="font-semibold text-blue-600">
                {otherUser.name}
              </span>{" "}
              and begin your journey together
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message._id}
              className={`flex ${
                message.senderId === currentUser.id
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-sm lg:max-w-md px-5 py-3 rounded-2xl shadow-lg transform transition-all duration-200 hover:scale-[1.02] ${
                  message.senderId === currentUser.id
                    ? "bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white shadow-blue-200"
                    : "bg-white text-gray-800 border border-gray-100 shadow-gray-200"
                }`}
              >
                <p className="text-sm leading-relaxed font-medium">
                  {message.content}
                </p>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/20">
                  <span
                    className={`text-xs font-medium ${
                      message.senderId === currentUser.id
                        ? "text-white/80"
                        : "text-gray-500"
                    }`}
                  >
                    {format(new Date(message.timestamp), "HH:mm")}
                  </span>
                  {message.senderId === currentUser.id && (
                    <span className="text-xs text-white/80 ml-2 flex items-center">
                      {message.isRead ? (
                        <svg
                          className="w-4 h-4 text-blue-200"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="w-3 h-3 text-white/60"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-800 max-w-xs lg:max-w-md px-5 py-3 rounded-2xl shadow-lg border border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="flex space-x-1">
                  <div
                    className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  ></div>
                </div>
                <span className="text-xs text-gray-600 font-medium">
                  {typingUser} is typing...
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="px-6 py-5 bg-gradient-to-r from-white via-gray-50 to-white border-t border-gray-100">
        <form
          onSubmit={handleSendMessage}
          className="flex items-center space-x-4"
        >
          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={handleTyping}
              placeholder={`Message ${otherUser.name}...`}
              className="w-full px-6 py-4 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-300 transition-all duration-200 text-gray-800 placeholder-gray-500 shadow-sm"
              disabled={isSending || !isConnected}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <button
                type="button"
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                  />
                </svg>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={!newMessage.trim() || isSending || !isConnected}
            className="px-6 py-4 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white rounded-2xl hover:from-blue-600 hover:via-purple-600 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            {isSending ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            )}
          </button>
        </form>

        {/* Send Message Status */}
        {isSending && (
          <div className="mt-3 flex items-center justify-center">
            <div className="flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-full">
              <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-blue-600 font-medium">
                Sending your message...
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
