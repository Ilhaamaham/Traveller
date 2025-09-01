"use client";

import React from "react";
import { Tourist } from "../types";
import { useAdmin } from "../AdminContext";

interface TouristTableProps {
  onEdit: (tourist: Tourist) => void;
}

export const TouristTable: React.FC<TouristTableProps> = ({ onEdit }) => {
  const { tourists, deleteTourist, updateTourist } = useAdmin();

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this tourist?")) {
      deleteTourist(id);
    }
  };

  const handleBlock = async (tourist: Tourist) => {
    try {
      const action = tourist.isActive ? "block" : "unblock";
      if (window.confirm(`Are you sure you want to ${action} this tourist?`)) {
        // Assuming you have an API endpoint to block/unblock tourists
        const response = await fetch(`/api/v1/tourists/${tourist._id}/status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isActive: !tourist.isActive }), // or true based on your logic
        });

        if (!response.ok) {
          throw new Error("Failed to update tourist status");
        }
        updateTourist(tourist._id, { isActive: !tourist.isActive });
        alert(`Tourist has been ${action}ed successfully.`);
      }
    } catch (error) {
      console.error("Error blocking/unblocking tourist:", error);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
        <h2 className="text-xl font-bold text-white">Tourist Management</h2>
        <p className="text-blue-100 text-sm mt-1">
          Manage registered tourists and their account status
        </p>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Tourist Details</span>
                </div>
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Contact Info
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {tourists.map((tourist, index) => (
              <tr
                key={tourist._id}
                className={`hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200 ${
                  index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                }`}
              >
                {/* Tourist Details */}
                <td className="px-6 py-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {tourist.name?.charAt(0)?.toUpperCase() || "T"}
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-semibold text-gray-900">
                        {tourist.name || "N/A"}
                      </div>
                      <div className="text-xs text-gray-500">
                        ID: {tourist._id.slice(-8)}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Contact Info */}
                <td className="px-6 py-5">
                  <div className="space-y-1">
                    <div className="text-sm text-gray-900 flex items-center">
                      <svg
                        className="w-4 h-4 text-gray-400 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                        />
                      </svg>
                      {tourist.email || "N/A"}
                    </div>
                    <div className="text-sm text-gray-500 flex items-center">
                      <svg
                        className="w-4 h-4 text-gray-400 mr-2"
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
                      {tourist.phone || "N/A"}
                    </div>
                  </div>
                </td>

                {/* Status */}
                <td className="px-6 py-5">
                  <div className="flex items-center">
                    <div
                      className={`w-3 h-3 rounded-full mr-2 ${
                        tourist.isActive
                          ? "bg-green-400 animate-pulse"
                          : "bg-red-400"
                      }`}
                    ></div>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        tourist.isActive
                          ? "bg-green-100 text-green-800 border border-green-200"
                          : "bg-red-100 text-red-800 border border-red-200"
                      }`}
                    >
                      {tourist.isActive ? "Active" : "Blocked"}
                    </span>
                  </div>
                </td>

                {/* Actions */}
                <td className="px-6 py-5">
                  <div className="flex items-center justify-center space-x-3">
                    <button
                      onClick={() => handleBlock(tourist)}
                      className={`inline-flex items-center px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 transform hover:scale-105 shadow-sm ${
                        tourist.isActive
                          ? "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 hover:shadow-md"
                          : "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:shadow-md"
                      }`}
                    >
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        {tourist.isActive ? (
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L5.636 5.636"
                          />
                        ) : (
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        )}
                      </svg>
                      {tourist.isActive ? "Block" : "Unblock"}
                    </button>

                    <button
                      onClick={() => handleDelete(tourist._id)}
                      className="inline-flex items-center px-4 py-2 rounded-lg text-xs font-medium bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 hover:shadow-md transition-all duration-200 transform hover:scale-105 shadow-sm"
                    >
                      <svg
                        className="w-4 h-4 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty State */}
        {tourists.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-12 h-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Tourists Found
            </h3>
            <p className="text-gray-500 max-w-sm mx-auto">
              Tourists will appear here when they register for your platform.
              You'll be able to manage their accounts from this dashboard.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
