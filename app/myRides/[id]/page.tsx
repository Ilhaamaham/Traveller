"use client";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

const RidesPage = () => {
  const params = useParams();
  const router = useRouter();
  const userId = params?.id;
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedCards, setExpandedCards] = useState(new Set());

  const fetchMyRides = async (userId: any) => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/v1/bookings/getBookingsByTourist/${userId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch rides");
      }

      const data = await response.json();
      console.log("Fetched rides data:", data);
      setRides(data.data);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleCardExpansion = (cardId: string) => {
    const newExpanded = new Set(expandedCards);
    if (newExpanded.has(cardId)) {
      newExpanded.delete(cardId);
    } else {
      newExpanded.add(cardId);
    }
    setExpandedCards(newExpanded);
  };

  // Function to handle contact guide
  const handleContactGuide = async (ride: any) => {
    try {
      // Create or get existing conversation
      console.log("Creating conversation with guide:");
      console.log("Guide ID:", ride.guide._id || ride.guide.id);
      console.log("Tourist ID:", userId);
      console.log("Tourist Name:", ride.pickupDetails.fullName);
      console.log("Guide Name:", ride.guide.user.name);
      console.log("Guide Avatar:", ride.guide.avatar || "");

      const response = await fetch("/api/conversations/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          touristId: userId,
          guideId: ride.guide._id || ride.guide.id,
          touristName: ride.pickupDetails.fullName, // or get from user data
          guideName: ride.guide.user.name,
          touristAvatar: "", // Add if available
          guideAvatar: ride.guide.avatar || "",
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Navigate to messaging page with conversation ID
        router.push(
          `/messaging?conversationId=${data.conversation._id}&guideId=${
            ride.guide._id || ride.guide.id
          }&guideName=${encodeURIComponent(ride.guide.user.name)}`
        );
      } else {
        console.error("Failed to create conversation:", data.error);
        alert("Failed to start conversation. Please try again.");
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
      alert("Failed to start conversation. Please try again.");
    }
  };

  useEffect(() => {
    if (userId) {
      fetchMyRides(userId);
    }
  }, [userId]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return "bg-emerald-500";
      case "pending":
        return "bg-amber-500";
      case "completed":
        return "bg-blue-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "text-emerald-600 bg-emerald-50 border-emerald-200";
      case "pending":
        return "text-amber-600 bg-amber-50 border-amber-200";
      case "failed":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <div className="text-xl font-semibold text-gray-700">
            Loading your rides...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md mx-4">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Something went wrong
            </h3>
            <p className="text-gray-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="py-12 px-4 sm:px-6 lg:px-8 mt-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">My Bookings</h1>
            <p className="text-lg text-white max-w-2xl mx-auto">
              Track and manage all your exciting travel experiences
            </p>
          </div>

          {rides.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-200 rounded-full flex items-center justify-center">
                <svg
                  className="w-12 h-12 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No bookings yet
              </h3>
              <p className="text-gray-600">
                Start exploring and book your first adventure!
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-6 max-w-7xl mx-auto ${
                rides.length === 1
                  ? "grid-cols-1 max-w-4xl"
                  : rides.length === 2
                  ? "grid-cols-1 lg:grid-cols-2"
                  : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
              }`}
            >
              {rides
                .filter((ride: any) => ride.paymentStatus === "paid")
                .map((ride: any) => {
                  const isExpanded = expandedCards.has(ride._id);
                  return (
                    <div
                      key={ride._id}
                      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
                    >
                      {/* Card Header - Always Visible */}
                      <div className="relative h-40 overflow-hidden">
                        <img
                          src={ride.selectedTour.image}
                          alt={ride.selectedTour.title}
                          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                        {/* Status Badges */}
                        <div className="absolute top-3 right-3 flex flex-col space-y-1">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getStatusColor(
                              ride.status
                            )}`}
                          >
                            {ride.status.charAt(0).toUpperCase() +
                              ride.status.slice(1)}
                          </span>
                        </div>

                        {/* Tour Title */}
                        <div className="absolute bottom-3 left-3 right-3">
                          <h2 className="text-lg font-bold text-white mb-1 line-clamp-2">
                            {ride.selectedTour.title}
                          </h2>
                          <div className="flex items-center justify-between text-white/90 text-sm">
                            <span>{ride.selectedTour.duration}</span>
                            <span className="font-semibold">
                              ${ride.totalAmount}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card Content - Compact by Default */}
                      <div className="p-4">
                        {/* Basic Info - Always Visible */}
                        <div className="mb-4">
                          <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                            {ride.selectedTour.description}
                          </p>

                          {/* Quick Details */}
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-500">Dates:</span>
                              <span className="font-medium">
                                {new Date(ride.startDate).toLocaleDateString()}{" "}
                                - {new Date(ride.endDate).toLocaleDateString()}
                              </span>
                            </div>
                            <span
                              className={`px-2 py-1 rounded text-xs border ${getPaymentStatusColor(
                                ride.paymentStatus
                              )}`}
                            >
                              {ride.paymentStatus}
                            </span>
                          </div>
                        </div>

                        {/* Expand/Collapse Button */}
                        <button
                          onClick={() => toggleCardExpansion(ride._id)}
                          className="w-full flex items-center justify-center py-2 mb-4 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                        >
                          <span className="text-sm font-medium mr-2">
                            {isExpanded ? "Show Less" : "View Details"}
                          </span>
                          <svg
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </button>

                        {/* Expanded Content */}
                        <div
                          className={`transition-all duration-300 overflow-hidden ${
                            isExpanded
                              ? "max-h-[2000px] opacity-100"
                              : "max-h-0 opacity-0"
                          }`}
                        >
                          <div className="space-y-4">
                            {/* Package Information */}
                            <div className="bg-blue-50 rounded-lg p-3">
                              <h3 className="font-semibold text-blue-900 mb-2 flex items-center text-sm">
                                <svg
                                  className="w-4 h-4 mr-2"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1V8z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                {ride.selectedPackage.name} Package -{" "}
                                {ride.selectedPackage.price}
                              </h3>
                              <div className="flex flex-wrap gap-1">
                                {ride.selectedPackage.features.map(
                                  (feature: string, idx: number) => (
                                    <span
                                      key={idx}
                                      className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                                    >
                                      {feature}
                                    </span>
                                  )
                                )}
                              </div>
                            </div>

                            {/* Trip Details */}
                            <div className="bg-emerald-50 rounded-lg p-3">
                              <h3 className="font-semibold text-emerald-900 mb-2 flex items-center text-sm">
                                <svg
                                  className="w-4 h-4 mr-2"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                Trip Information
                              </h3>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <span className="text-gray-600">
                                    Group Size:
                                  </span>
                                  <p className="font-semibold">
                                    {ride.groupSize}{" "}
                                    {ride.groupSize === 1 ? "Person" : "People"}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-gray-600">
                                    Accommodation:
                                  </span>
                                  <p className="font-semibold">
                                    {ride.accommodation}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-gray-600">Meals:</span>
                                  <p className="font-semibold">
                                    {ride.mealPreference}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-gray-600">Booked:</span>
                                  <p className="font-semibold">
                                    {new Date(
                                      ride.createdAt
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Guide Information */}
                            <div className="bg-purple-50 rounded-lg p-3">
                              <h3 className="font-semibold text-purple-900 mb-2 flex items-center text-sm">
                                <svg
                                  className="w-4 h-4 mr-2"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                Your Guide
                              </h3>
                              <p className="text-xs text-gray-600 mb-2">
                                {ride.guide.bio}
                              </p>
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-600">
                                  Languages: {ride.guide.languages.join(", ")}
                                </span>
                                <span className="text-gray-600">
                                  {ride.guide.experience} years exp
                                </span>
                              </div>
                            </div>

                            {/* Pickup Information */}
                            <div className="bg-amber-50 rounded-lg p-3">
                              <h3 className="font-semibold text-amber-900 mb-2 flex items-center text-sm">
                                <svg
                                  className="w-4 h-4 mr-2"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                Pickup Details
                              </h3>
                              <div className="grid grid-cols-1 gap-1 text-xs">
                                <div>
                                  <span className="text-gray-600">
                                    Contact:
                                  </span>
                                  <p className="font-semibold">
                                    {ride.pickupDetails.fullName} -{" "}
                                    {ride.pickupDetails.phoneNumber}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-gray-600">
                                    Address:
                                  </span>
                                  <p className="font-semibold">
                                    {ride.pickupDetails.address},{" "}
                                    {ride.pickupDetails.city}
                                  </p>
                                  {ride.pickupDetails.landmark && (
                                    <p className="text-amber-700">
                                      Near {ride.pickupDetails.landmark}
                                    </p>
                                  )}
                                </div>
                                <div>
                                  <span className="text-gray-600">
                                    Duration:
                                  </span>
                                  <span className="font-semibold text-amber-700 ml-2">
                                    {ride.pickupDuration}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Special Requests */}
                            {ride.specialRequests && (
                              <div className="bg-indigo-50 rounded-lg p-3">
                                <h4 className="font-semibold text-indigo-900 mb-1 text-sm">
                                  Special Requests:
                                </h4>
                                <p className="text-xs text-indigo-800">
                                  {ride.specialRequests}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons - Always Visible */}
                        <div className="flex gap-2 mt-4">
                          <button className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 px-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-medium shadow text-sm">
                            View Details
                          </button>
                          <button
                            onClick={() => handleContactGuide(ride)}
                            className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-2 px-3 rounded-lg hover:from-emerald-700 hover:to-emerald-800 transition-all font-medium shadow text-sm"
                          >
                            Contact Guide
                          </button>
                          {ride.status.toLowerCase() === "pending" && (
                            <button className="px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all font-medium shadow text-sm">
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RidesPage;
