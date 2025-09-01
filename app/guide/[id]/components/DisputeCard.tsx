import React from "react";
import { useApp } from "../GuideContext";

export interface Dispute {
  id: string;
  customer: string;
  message: string;
  avatar: string;
  touristId?: string; // Add this to link to conversations
}

const DisputeCard: React.FC<{ dispute: Dispute }> = ({ dispute }) => {
  const { guide, setSideBarvalue } = useApp();

  const handleReply = async () => {
    try {
      // Create or get existing conversation
      const response = await fetch("/api/conversations/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          touristId: dispute.touristId || dispute.id, // Use touristId if available
          guideId: guide._id,
          touristName: dispute.customer,
          guideName: guide.name,
          touristAvatar: dispute.avatar,
          guideAvatar: guide.profileImage || "",
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Switch to messages section
        setSideBarvalue("messages");
      } else {
        console.error("Failed to create conversation:", data.error);
        alert("Failed to start conversation. Please try again.");
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
      alert("Failed to start conversation. Please try again.");
    }
  };

  return (
    <div className="bg-red-50 rounded-lg p-4 border border-red-200">
      <div className="flex items-start space-x-4">
        <img
          src={dispute.avatar}
          alt={dispute.customer}
          className="w-12 h-12 rounded-full"
        />

        <div className="flex-1">
          <div className="font-medium text-gray-800 mb-1">
            {dispute.customer}
          </div>
          <div className="text-sm text-gray-600 mb-3">{dispute.message}</div>
        </div>

        <button
          onClick={handleReply}
          className="bg-orange-400 text-white px-4 py-2 rounded-md hover:bg-orange-500 transition-colors"
        >
          Reply
        </button>
      </div>
    </div>
  );
};

export default DisputeCard;
