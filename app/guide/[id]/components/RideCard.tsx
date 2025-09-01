import React from "react";
import { useApp } from "../GuideContext";

interface Tourist {
  _id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
}

interface Guide {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    avatar: string;
  };
  bio: string;
  experience: number;
  languages: string[];
  specializations: string[];
  hourlyRate: number;
  location: {
    city: string;
    country: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  rating: {
    average: number;
    count: number;
  };
}

interface SelectedTour {
  id: number;
  title: string;
  image: string;
  basePrice: number;
  rating: number;
  minDays: number;
  maxDays: number;
  description: string;
  duration: string;
  price: string;
  pricePerDay: string;
}

interface SelectedPackage {
  id: number;
  name: string;
  pricePerDay: string;
  features: string[];
  price: string;
}

interface PickupDetails {
  fullName: string;
  phoneNumber: string;
  email: string;
  country: string;
  city: string;
  address: string;
  landmark: string;
  motherLanguage: string;
  preferredLanguage: string;
  specialInstructions: string;
}

interface Booking {
  _id: string;
  tourist: Tourist;
  guide: Guide;
  selectedTour: SelectedTour;
  selectedPackage: SelectedPackage;
  startDate: string;
  endDate: string;
  accommodation: string;
  mealPreference: string;
  pickupDuration: string;
  pickupDetails: PickupDetails;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  groupSize: number;
  specialRequests: string;
  createdAt: string;
  updatedAt: string;
}

const RideCard: React.FC<{ booking: Booking }> = ({ booking }) => {
  const { refreshBookings } = useApp();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return {
          bg: "bg-emerald-100",
          text: "text-emerald-700",
          dot: "bg-emerald-500",
        };
      case "pending":
        return {
          bg: "bg-amber-100",
          text: "text-amber-700",
          dot: "bg-amber-500",
        };
      case "cancelled":
        return { bg: "bg-red-100", text: "text-red-700", dot: "bg-red-500" };
      default:
        return { bg: "bg-gray-100", text: "text-gray-700", dot: "bg-gray-500" };
    }
  };

  const getPaymentStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return { bg: "bg-emerald-100", text: "text-emerald-700" };
      case "pending":
        return { bg: "bg-amber-100", text: "text-amber-700" };
      case "failed":
        return { bg: "bg-red-100", text: "text-red-700" };
      default:
        return { bg: "bg-gray-100", text: "text-gray-700" };
    }
  };

  const handleAcceptBooking = async () => {
    try {
      const response = await fetch(
        `/api/v1/bookings/updateStatus/${booking._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: "confirmed" }),
        }
      );

      if (response.ok) {
        await refreshBookings();
      } else {
        console.error("Failed to accept booking");
      }
    } catch (error) {
      console.error("Error accepting booking:", error);
    }
  };

  const statusConfig = getStatusConfig(booking.status);
  const paymentStatusConfig = getPaymentStatusConfig(booking.paymentStatus);

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 w-80 overflow-x-hidden">
      {/* Tour Image Header */}
      <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-600">
        <img
          src={booking.selectedTour.image}
          alt={booking.selectedTour.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Status Dot */}
        <div className="absolute top-3 right-3">
          <div className={`w-3 h-3 rounded-full ${statusConfig.dot}`}></div>
        </div>

        {/* Title Overlay */}
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-white font-bold text-lg leading-tight line-clamp-2">
            {booking.selectedTour.title}
          </h3>
          <p className="text-white/80 text-sm mt-1">
            {booking.selectedTour.duration}
          </p>
        </div>
      </div>

      <div className="p-5">
        {/* Status Badges */}
        <div className="flex gap-2 mb-4">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}
          >
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${paymentStatusConfig.bg} ${paymentStatusConfig.text}`}
          >
            {booking.paymentStatus.charAt(0).toUpperCase() +
              booking.paymentStatus.slice(1)}
          </span>
        </div>

        {/* Customer Info */}
        <div className="mb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-semibold">
                {booking.tourist.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">
                {booking.tourist.name}
              </p>
              <p className="text-sm text-gray-600">{booking.tourist.phone}</p>
            </div>
          </div>
        </div>

        {/* Booking Details */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Date & Time</span>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {formatDate(booking.startDate)}
              </p>
              <p className="text-xs text-gray-500">
                {formatTime(booking.startDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Group Size</span>
            <span className="text-sm font-medium text-gray-900">
              {booking.groupSize} people
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Language</span>
            <span className="text-sm font-medium text-gray-900">
              {booking.pickupDetails.preferredLanguage}
            </span>
          </div>

          <div>
            <span className="text-sm text-gray-600 block mb-1">
              Pickup Location
            </span>
            <p className="text-sm text-gray-900">
              {booking.pickupDetails.address}
            </p>
            <p className="text-xs text-gray-500">
              {booking.pickupDetails.city}
            </p>
            {booking.pickupDetails.landmark && (
              <p className="text-xs text-gray-500">
                Near {booking.pickupDetails.landmark}
              </p>
            )}
          </div>
        </div>

        {/* Special Requests */}
        {booking.specialRequests && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs font-medium text-blue-700 mb-1">
              Special Requests
            </p>
            <p className="text-xs text-blue-600">{booking.specialRequests}</p>
          </div>
        )}

        {/* Price */}
        <div className="text-center mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-2xl font-bold text-gray-900">
            ${booking.totalAmount}
          </p>
          <p className="text-xs text-gray-500">Total Amount</p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {booking.status === "pending" ? (
            <>
              <button
                onClick={handleAcceptBooking}
                className="w-full bg-green-500 text-white py-3 rounded-lg font-medium hover:bg-green-600 transition-colors"
              >
                Accept Booking
              </button>
              <button className="w-full bg-red-500 text-white py-3 rounded-lg font-medium hover:bg-red-600 transition-colors">
                Decline
              </button>
            </>
          ) : booking.status === "confirmed" ? (
            <button className="w-full bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors">
              Start Tour
            </button>
          ) : (
            <button
              className="w-full bg-gray-400 text-white py-3 rounded-lg font-medium cursor-not-allowed"
              disabled
            >
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RideCard;
