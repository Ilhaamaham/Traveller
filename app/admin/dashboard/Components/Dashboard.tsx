"use client";

import React from "react";
import { useAdmin } from "../AdminContext";

export const Dashboard: React.FC = () => {
  const { guides, tourists, loading, error } = useAdmin();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
        Error: {error}
      </div>
    );
  }

  const activeGuides = guides.filter((guide) => guide.isActive).length;
  const activeTourists = tourists.length; // All tourists are considered active based on your API data

  const averageRating =
    guides.length > 0
      ? guides.reduce((sum, guide) => sum + guide.rating.average, 0) /
        guides.length
      : 0;

  const verifiedGuides = guides.filter(
    (guide) => guide.verificationStatus === "verified"
  ).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Total Guides
        </h3>
        <p className="text-3xl font-bold text-blue-600">{guides.length}</p>
        <p className="text-sm text-gray-500">{activeGuides} active</p>
        <p className="text-xs text-gray-400">{verifiedGuides} verified</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Total Tourists
        </h3>
        <p className="text-3xl font-bold text-green-600">{tourists.length}</p>
        <p className="text-sm text-gray-500">{activeTourists} registered</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Average Rating
        </h3>
        <p className="text-3xl font-bold text-yellow-600">
          {isNaN(averageRating) ? "0.0" : averageRating.toFixed(1)}
        </p>
        <p className="text-sm text-gray-500">⭐ Guide ratings</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Platform Health
        </h3>
        <p className="text-3xl font-bold text-purple-600">
          {guides.length + tourists.length > 0
            ? Math.round(
                ((activeGuides + activeTourists) /
                  (guides.length + tourists.length)) *
                  100
              )
            : 0}
          %
        </p>
        <p className="text-sm text-gray-500">Active users</p>
      </div>
    </div>
  );
};
