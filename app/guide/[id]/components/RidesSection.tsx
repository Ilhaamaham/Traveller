import { useApp } from "../GuideContext";
import RideCard from "./RideCard";
import React from "react";

const RidesSection: React.FC = () => {
  const { bookings } = useApp();

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          Tours ({bookings.length})
        </h2>
      </div>

      {/* Grid Layout for Side by Side Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 ">
        {bookings.length > 0 ? (
          bookings.map((booking: any) => (
            <RideCard key={booking._id} booking={booking} />
          ))
        ) : (
          <div className="col-span-full bg-gray-50 rounded-lg p-8 text-center">
            <p className="text-gray-600">No tours scheduled for today</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default RidesSection;
