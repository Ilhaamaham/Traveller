import React, { useState, useEffect } from "react";
import {
  User,
  MapPin,
  Clock,
  DollarSign,
  Languages,
  Award,
  FileText,
  Bell,
  Shield,
  LogOut,
} from "lucide-react";
import { useApp } from "../GuideContext";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const { guide } = useApp();

  // Initialize state with guide data or defaults
  const [guideData, setGuideData] = useState({
    bio: "",
    experience: 0,
    languages: [],
    specializations: [],
    hourlyRate: 0,
    location: {
      city: "",
      country: "",
      coordinates: {
        lat: 0,
        lng: 0,
      },
    },
    isActive: true,
    verificationStatus: "pending",
  });

  const [availability, setAvailability] = useState([
    {
      date: "2025-06-25",
      timeSlots: [
        { startTime: "09:00", endTime: "12:00", isBooked: false },
        { startTime: "14:00", endTime: "17:00", isBooked: true },
      ],
    },
  ]);

  // Update guideData when guide prop changes
  useEffect(() => {
    if (guide) {
      setGuideData({
        bio: guide.bio || "",
        experience: guide.experience || 0,
        languages: guide.languages || [],
        specializations: guide.specializations || [],
        hourlyRate: guide.hourlyRate || 0,
        location: {
          city: guide.location?.city || "",
          country: guide.location?.country || "",
          coordinates: guide.location?.coordinates || { lat: 0, lng: 0 },
        },
        isActive: guide.isActive !== undefined ? guide.isActive : true,
        verificationStatus: guide.verificationStatus || "pending",
      });

      // Update availability if it exists in guide data
      if (guide.availability && guide.availability.length > 0) {
        setAvailability(guide.availability);
      }
    }
  }, [guide]);

  console.log("Guide Data:", guide);
  console.log("Component State:", guideData);

  const specializationOptions = [
    "adventure",
    "cultural",
    "historical",
    "nature",
    "food",
    "photography",
    "wildlife",
  ];

  const handleInputChange = (field, value) => {
    if (field.includes(".")) {
      const [parent, child] = field.split(".");
      setGuideData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setGuideData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleArrayChange = (field, value, action = "toggle") => {
    setGuideData((prev) => {
      const currentArray = prev[field] || [];
      if (action === "toggle") {
        return {
          ...prev,
          [field]: currentArray.includes(value)
            ? currentArray.filter((item) => item !== value)
            : [...currentArray, value],
        };
      }
      return prev;
    });
  };

  const addLanguage = (language) => {
    if (language && !guideData.languages.includes(language)) {
      setGuideData((prev) => ({
        ...prev,
        languages: [...prev.languages, language],
      }));
    }
  };

  const removeLanguage = (language) => {
    setGuideData((prev) => ({
      ...prev,
      languages: prev.languages.filter((lang) => lang !== language),
    }));
  };

  const addTimeSlot = (date) => {
    const newSlot = { startTime: "09:00", endTime: "12:00", isBooked: false };
    setAvailability((prev) => {
      const existingDateIndex = prev.findIndex((item) => item.date === date);
      if (existingDateIndex >= 0) {
        const updated = [...prev];
        updated[existingDateIndex].timeSlots.push(newSlot);
        return updated;
      } else {
        return [...prev, { date, timeSlots: [newSlot] }];
      }
    });
  };

  const handleSaveChanges = () => {
    // This would typically make an API call to update the guide data
    console.log("Saving changes:", guideData);
    // You can add your API call here to update the guide profile
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "availability", label: "Availability", icon: Clock },
    { id: "pricing", label: "Pricing", icon: DollarSign },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "account", label: "Account", icon: Shield },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio
              </label>
              <textarea
                value={guideData.bio}
                onChange={(e) => handleInputChange("bio", e.target.value)}
                rows={4}
                maxLength={500}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Tell potential clients about yourself..."
              />
              <p className="text-sm text-gray-500 mt-1">
                {guideData.bio.length}/500 characters
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Years of Experience
                </label>
                <input
                  type="number"
                  value={guideData.experience}
                  onChange={(e) =>
                    handleInputChange(
                      "experience",
                      parseInt(e.target.value) || 0
                    )
                  }
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={guideData.location.city}
                    onChange={(e) =>
                      handleInputChange("location.city", e.target.value)
                    }
                    placeholder="City"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={guideData.location.country}
                    onChange={(e) =>
                      handleInputChange("location.country", e.target.value)
                    }
                    placeholder="Country"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Languages
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {guideData.languages.map((lang, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                  >
                    {lang}
                    <button
                      onClick={() => removeLanguage(lang)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="newLanguage"
                  placeholder="Add a language"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      addLanguage(e.target.value);
                      e.target.value = "";
                    }
                  }}
                />
                <button
                  onClick={() => {
                    const input = document.getElementById("newLanguage");
                    if (input) {
                      addLanguage(input.value);
                      input.value = "";
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specializations
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {specializationOptions.map((spec) => (
                  <label key={spec} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={guideData.specializations.includes(spec)}
                      onChange={() =>
                        handleArrayChange("specializations", spec)
                      }
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm capitalize">{spec}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case "availability":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Manage Your Availability</h3>
              <button
                onClick={() =>
                  addTimeSlot(new Date().toISOString().split("T")[0])
                }
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Time Slot
              </button>
            </div>

            {availability.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>
                  No availability slots set. Add your first time slot to get
                  started.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {availability.map((dayAvailability, dayIndex) => (
                  <div
                    key={dayIndex}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <h4 className="font-medium mb-3">
                      {new Date(dayAvailability.date).toLocaleDateString(
                        "en-US",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </h4>
                    <div className="grid gap-2">
                      {dayAvailability.timeSlots.map((slot, slotIndex) => (
                        <div
                          key={slotIndex}
                          className={`flex items-center justify-between p-3 rounded-lg ${
                            slot.isBooked
                              ? "bg-red-50 border border-red-200"
                              : "bg-green-50 border border-green-200"
                          }`}
                        >
                          <div className="flex items-center space-x-4">
                            <span className="font-medium">
                              {slot.startTime} - {slot.endTime}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                slot.isBooked
                                  ? "bg-red-100 text-red-800"
                                  : "bg-green-100 text-green-800"
                              }`}
                            >
                              {slot.isBooked ? "Booked" : "Available"}
                            </span>
                          </div>
                          {!slot.isBooked && (
                            <button className="text-red-600 hover:text-red-800">
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case "pricing":
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hourly Rate (USD)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-gray-500">$</span>
                <input
                  type="number"
                  value={guideData.hourlyRate}
                  onChange={(e) =>
                    handleInputChange(
                      "hourlyRate",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  min="0"
                  step="0.01"
                  className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Set your hourly rate for guiding services
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Pricing Tips</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Research local market rates</li>
                <li>• Consider your experience level</li>
                <li>• Factor in special skills or certifications</li>
                <li>• Account for travel time and expenses</li>
              </ul>
            </div>
          </div>
        );

      case "notifications":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Booking Notifications</h4>
                  <p className="text-sm text-gray-500">
                    Get notified when someone books your services
                  </p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Message Notifications</h4>
                  <p className="text-sm text-gray-500">
                    Get notified of new messages from clients
                  </p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Review Notifications</h4>
                  <p className="text-sm text-gray-500">
                    Get notified when clients leave reviews
                  </p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Marketing Updates</h4>
                  <p className="text-sm text-gray-500">
                    Receive tips and updates to improve your profile
                  </p>
                </div>
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        );

      case "account":
        return (
          <div className="space-y-6">
            <div
              className={`border rounded-lg p-4 ${
                guideData.verificationStatus === "verified"
                  ? "bg-green-50 border-green-200"
                  : guideData.verificationStatus === "pending"
                  ? "bg-yellow-50 border-yellow-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              <div className="flex items-center">
                <Award
                  className={`h-5 w-5 mr-2 ${
                    guideData.verificationStatus === "verified"
                      ? "text-green-600"
                      : guideData.verificationStatus === "pending"
                      ? "text-yellow-600"
                      : "text-red-600"
                  }`}
                />
                <span
                  className={`font-medium ${
                    guideData.verificationStatus === "verified"
                      ? "text-green-900"
                      : guideData.verificationStatus === "pending"
                      ? "text-yellow-900"
                      : "text-red-900"
                  }`}
                >
                  Verification Status:{" "}
                  {guideData.verificationStatus.charAt(0).toUpperCase() +
                    guideData.verificationStatus.slice(1)}
                </span>
              </div>
              {guideData.verificationStatus === "pending" && (
                <p className="text-sm text-yellow-700 mt-2">
                  Your verification is being processed. This may take 1-3
                  business days.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Account Status</h4>
                <p className="text-sm text-gray-500">
                  {guideData.isActive
                    ? "Your profile is active and visible to clients"
                    : "Your profile is currently inactive"}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={guideData.isActive}
                  onChange={(e) =>
                    handleInputChange("isActive", e.target.checked)
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="border-t pt-6">
              <h4 className="font-medium text-red-900 mb-4">Danger Zone</h4>
              <div className="space-y-3">
                <button className="w-full px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50">
                  Deactivate Account
                </button>
                <button className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">{renderTabContent()}</div>

          <div className="border-t border-gray-200 px-6 py-4">
            <div className="flex justify-end space-x-3">
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button
                onClick={handleSaveChanges}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
