import React, { useState } from "react";
import { Menu, User, ChevronDown, Settings, LogOut, Bell } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useApp } from "../GuideContext";

const Header: React.FC = () => {
  const { setSidebarOpen, siderBarValue } = useApp();
  const { data: session, status } = useSession();
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Get user data from session
  const user = session?.user;
  const isLoading = status === "loading";

  // Function to get user initials for fallback avatar
  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Generate avatar URL or use initials
  const getAvatarContent = () => {
    if (user?.avatar && user.avatar !== "") {
      return (
        <img
          src={user.avatar}
          alt={user.name || "User"}
          className="w-10 h-10 rounded-full object-cover"
        />
      );
    }
    return (
      <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
        {user?.name ? getUserInitials(user.name) : "U"}
      </div>
    );
  };

  // Show loading state
  if (isLoading) {
    return (
      <header className="bg-white shadow-sm border-b px-6 py-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden mr-4 p-1 hover:bg-gray-100 rounded"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-2xl font-bold text-gray-800 first-letter:uppercase">
              {siderBarValue}
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
          </div>
        </div>
      </header>
    );
  }

  // Show login required state
  if (!session || !user) {
    return (
      <header className="bg-white shadow-sm border-b px-6 py-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden mr-4 p-1 hover:bg-gray-100 rounded"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-2xl font-bold text-gray-800 first-letter:uppercase">
              {siderBarValue}
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
              Sign In
            </button>
          </div>
        </div>
      </header>
    );
  }
  const handleSignOut = async () => {
    try {
      await signOut({ redirect: true, callbackUrl: "/" });
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <header className="bg-white shadow-sm border-b px-6 py-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden mr-4 p-1 hover:bg-gray-100 rounded"
          >
            <Menu size={24} />
          </button>
          <h1 className="text-2xl font-bold text-gray-800 first-letter:uppercase">
            {siderBarValue}
          </h1>
        </div>

        <div className="flex items-center space-x-4">
          {/* Notification Bell */}
          <button className="p-2 hover:bg-gray-100 rounded-full relative">
            <Bell size={20} className="text-gray-600" />
            {/* Optional: Add notification dot */}
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {getAvatarContent()}
              <div className="hidden md:block text-left">
                <div className="text-sm font-medium text-gray-900">
                  {user.name || "User"}
                </div>
                <div className="text-xs text-gray-500 capitalize">
                  {user.role || "Member"}
                  {user.isVerified && (
                    <span className="ml-1 text-green-500">✓</span>
                  )}
                </div>
              </div>
              <ChevronDown
                size={16}
                className={`text-gray-400 transition-transform ${
                  showUserMenu ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border py-2 z-50">
                {/* User Info Section */}
                <div className="px-4 py-3 border-b">
                  <div className="flex items-center space-x-3">
                    {getAvatarContent()}
                    <div>
                      <div className="font-medium text-gray-900">
                        {user.name || "User"}
                      </div>
                      <div className="text-sm text-gray-500">
                        {user.email || "No email"}
                      </div>
                      <div className="text-xs text-gray-400">
                        Phone: {user.phone || "Not provided"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-1">
                  <button className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <User size={16} />
                    <span>Profile Settings</span>
                  </button>
                  <button className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <Settings size={16} />
                    <span>Account Settings</span>
                  </button>
                  <hr className="my-1" />
                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {showUserMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </header>
  );
};

export default Header;
