"use client";

import React, { useState } from "react";
import { AdminProvider, useAdmin } from "./AdminContext";
import { GuideForm } from "./Components/GuideForm";
import { TouristForm } from "./Components/TouristForm";
import { GuideTable } from "./Components/GuideTable";
import { TouristTable } from "./Components/TouristTable";
import { Dashboard } from "./Components/Dashboard";
import { Guide, Tourist } from "./types";

type ActiveTab = "dashboard" | "guides" | "tourists";
type FormState = {
  type: "guide" | "tourist" | null;
  editing: boolean;
  data: Guide | Tourist | null;
};

const AdminPageContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [formState, setFormState] = useState<FormState>({
    type: null,
    editing: false,
    data: null,
  });

  const { addGuide, updateGuide, addTourist, updateTourist } = useAdmin();

  const handleAddGuide = () => {
    setFormState({ type: "guide", editing: false, data: null });
  };

  const handleEditGuide = (guide: Guide) => {
    setFormState({ type: "guide", editing: true, data: guide });
  };

  const handleAddTourist = () => {
    setFormState({ type: "tourist", editing: false, data: null });
  };

  const handleEditTourist = (tourist: Tourist) => {
    setFormState({ type: "tourist", editing: true, data: tourist });
  };

  const handleFormSubmit = (data: any) => {
    if (formState.type === "guide") {
      if (formState.editing && formState.data) {
        updateGuide((formState.data as Guide)._id, data);
      } else {
        addGuide(data);
      }
    } else if (formState.type === "tourist") {
      if (formState.editing && formState.data) {
        updateTourist((formState.data as Tourist)._id, data);
      } else {
        addTourist(data);
      }
    }
    setFormState({ type: null, editing: false, data: null });
  };

  const handleFormCancel = () => {
    setFormState({ type: null, editing: false, data: null });
  };

  const tabButtonClass = (tab: ActiveTab) => `
    px-4 py-2 font-medium text-sm rounded-md transition-colors
    ${
      activeTab === tab
        ? "bg-blue-600 text-white"
        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
    }
  `;

  return (
    <div className="min-h-screen bg-gray-100 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Tourist Guide Admin Dashboard
          </h1>
          <p className="text-gray-600">
            Manage guides and tourists for your platform
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-4 mb-8">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={tabButtonClass("dashboard")}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab("guides")}
            className={tabButtonClass("guides")}
          >
            Guides Management
          </button>
          <button
            onClick={() => setActiveTab("tourists")}
            className={tabButtonClass("tourists")}
          >
            Tourists Management
          </button>
        </div>

        {/* Form Modal */}
        {formState.type && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4">
                {formState.editing
                  ? `Edit ${formState.type === "guide" ? "Guide" : "Tourist"}`
                  : `Add New ${
                      formState.type === "guide" ? "Guide" : "Tourist"
                    }`}
              </h2>
              {formState.type === "guide" ? (
                <GuideForm
                  guide={
                    formState.editing ? (formState.data as Guide) : undefined
                  }
                  onSubmit={handleFormSubmit}
                  onCancel={handleFormCancel}
                />
              ) : (
                <TouristForm
                  tourist={
                    formState.editing ? (formState.data as Tourist) : undefined
                  }
                  onSubmit={handleFormSubmit}
                  onCancel={handleFormCancel}
                />
              )}
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-md">
          {activeTab === "dashboard" && (
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Dashboard Overview
              </h2>
              <Dashboard />
            </div>
          )}

          {activeTab === "guides" && (
            <div className="p-6">
              <GuideTable onEdit={handleEditGuide} />
            </div>
          )}

          {activeTab === "tourists" && (
            <div className="p-6">
              <TouristTable onEdit={handleEditTourist} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main Admin Page Component
const AdminPage: React.FC = () => {
  return (
    <AdminProvider>
      <AdminPageContent />
    </AdminProvider>
  );
};

export default AdminPage;
