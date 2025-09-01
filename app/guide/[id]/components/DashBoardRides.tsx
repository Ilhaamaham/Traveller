import { useApp } from "../GuideContext";
import RideCard from "./RideCard";
import React from "react";

const DashBoardRidesSection: React.FC = () => {
  const { bookings } = useApp();

  // Filter bookings for today
  const today = new Date().toISOString().split("T")[0];
  const todaysBookings = bookings.filter((booking) => {
    const bookingDate = new Date(booking.startDate).toISOString().split("T")[0];
    return bookingDate === today;
  });

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          Tours For Today ({todaysBookings.length})
        </h2>
        <button className="text-blue-600 hover:text-blue-800">More</button>
      </div>

      <div className="space-y-4">
        {todaysBookings.length > 0 ? (
          todaysBookings.map((booking: any) => (
            <RideCard key={booking._id} booking={booking} />
          ))
        ) : (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <p className="text-gray-600">No tours scheduled for today</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default DashBoardRidesSection;
