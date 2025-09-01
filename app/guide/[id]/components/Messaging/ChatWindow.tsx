import React, { useState, useEffect, useRef } from "react";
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

interface ChatWindowProps {
  conversationId: string;
  currentUser: {
    id: string;
    type: "guide";
    name: string;
  };
  otherUser: {
    id: string;
    type: "tourist";
    name: string;
    avatar?: string;
  };
  onMessageSent?: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  conversationId,
  currentUser,
  otherUser,
  onMessageSent,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    // messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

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
        }
      } catch (error) {
        console.error("Error loading messages:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (conversationId) {
      loadMessages();
    }
  }, [conversationId]);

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
        setNewMessage("");
        if (onMessageSent) {
          onMessageSent();
        }
      } else {
        console.error("Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-white rounded-lg shadow-xl border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-4 rounded-t-lg">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full animate-pulse"></div>
            <div className="space-y-2">
              <div className="w-24 h-3 bg-white/20 rounded animate-pulse"></div>
              <div className="w-16 h-2 bg-white/20 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-indigo-50">
          <div className="text-center">
            <div className="relative mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-2xl animate-pulse mx-auto"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-indigo-200 rounded-2xl animate-spin mx-auto"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading conversation...</p>
            <p className="text-gray-400 text-sm mt-1">
              Please wait while we fetch your messages
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-white rounded-lg shadow-xl border border-gray-100">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg border border-white/30">
                <span className="text-white font-bold text-lg">
                  {otherUser.name.charAt(0).toUpperCase() || "U"}
                </span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white shadow-sm"></div>
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">{otherUser.name}</h3>
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-white/20 text-white border border-white/30">
                  <svg
                    className="w-3 h-3 mr-1"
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
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  Tourist
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-2 hover:bg-white/20 rounded-lg transition-colors">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </button>
            <button className="p-2 hover:bg-white/20 rounded-lg transition-colors">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 5v.01M12 19v.01M12 5a2 2 0 100 4 2 2 0 000-4zM12 15a2 2 0 100 4 2 2 0 000-4z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 p-4 space-y-4 ">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="relative mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center shadow-lg">
                <svg
                  className="w-10 h-10 text-indigo-500"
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
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full animate-bounce flex items-center justify-center">
                <span className="text-xs">✨</span>
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Start Your Conversation
            </h3>
            <p className="text-gray-600 max-w-sm leading-relaxed">
              Send a friendly message to help{" "}
              <span className="font-semibold text-indigo-600">
                {otherUser.name}
              </span>{" "}
              with their travel needs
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
                className={`flex items-end space-x-2 max-w-xs lg:max-w-md  ${
                  message.senderId === currentUser.id
                    ? "flex-row-reverse space-x-reverse"
                    : ""
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                    message.senderId === currentUser.id
                      ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white"
                      : "bg-gradient-to-br from-gray-400 to-gray-500 text-white"
                  }`}
                >
                  {message.senderId === currentUser.id
                    ? currentUser?.name?.charAt(0).toUpperCase() || "?"
                    : otherUser?.name?.charAt(0).toUpperCase() || "?"}
                </div>
                <div
                  className={`relative px-4 py-3 rounded-2xl shadow-sm ${
                    message.senderId === currentUser.id
                      ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-br-sm"
                      : "bg-white text-gray-900 border border-gray-200 rounded-bl-sm shadow-md"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <div
                    className={`flex items-center justify-between mt-2 text-xs ${
                      message.senderId === currentUser.id
                        ? "text-indigo-100"
                        : "text-gray-500"
                    }`}
                  >
                    <span>{format(new Date(message.timestamp), "HH:mm")}</span>
                    {message.senderId === currentUser.id && (
                      <div className="flex items-center ml-2">
                        {message.isRead ? (
                          <svg
                            className="w-4 h-4 text-green-300"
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
                            className="w-4 h-4 text-indigo-300"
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
                      </div>
                    )}
                  </div>
                  <div
                    className={`absolute bottom-0 w-0 h-0 ${
                      message.senderId === currentUser.id
                        ? "right-0 border-l-8 border-l-transparent border-t-8 border-t-purple-600"
                        : "left-0 border-r-8 border-r-transparent border-t-8 border-t-white"
                    }`}
                  ></div>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Enhanced Message Input */}
      <div className="border-t bg-white p-4">
        <form onSubmit={handleSendMessage} className="space-y-3">
          <div className="flex items-end space-x-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={`Message ${otherUser.name}...`}
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 hover:bg-white transition-all duration-200 resize-none"
                disabled={isSending}
              />
              {newMessage.length > 0 && (
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      newMessage.length > 200 ? "bg-red-400" : "bg-green-400"
                    }`}
                  ></div>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                title="Attach file"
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
                    strokeWidth={2}
                    d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                  />
                </svg>
              </button>
              <button
                type="submit"
                disabled={!newMessage.trim() || isSending}
                className="group relative px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl hover:from-indigo-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 shadow-lg disabled:hover:scale-100"
              >
                {isSending ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span className="font-medium">Sending...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">Send</span>
                    <svg
                      className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      />
                    </svg>
                  </div>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
