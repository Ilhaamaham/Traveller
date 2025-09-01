// Updated Dashboard.tsx
import React from "react";
import DisputesSection from "./DisputesSection";
import Header from "./Header";
import RequestsSection from "./RequestsSection";
import RidesSection from "./RidesSection";
import DashBoardRides from "./DashBoardRides";
import Sidebar from "./Sidebar";
import { useApp } from "../GuideContext";
import Settings from "./Settings";
import MessagingSection from "./Messaging/MessagingSection";

const Dashboard: React.FC = () => {
  const { siderBarValue, guide } = useApp();

  return (
    <>
      {guide && !guide.isActive ? (
        <div className="flex items-center justify-center h-screen bg-gray-100">
          <div className="bg-white p-8 rounded shadow-md text-center">
            <h2 className="text-2xl font-bold mb-4 text-red-600">
              Account Inactive
            </h2>
            <p className="text-gray-700">
              Your guide account is currently inactive. Please contact support
              or check your email for more information on how to reactivate your
              account.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex h-screen bg-gray-50">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />

            <main className="flex-1 overflow-y-auto p-6">
              <div className="max-w-6xl mx-auto">
                {siderBarValue === "dashboard" && <DashBoardRides />}
                {siderBarValue === "rides" && <RidesSection />}
                {siderBarValue === "messages" && <MessagingSection />}
                {siderBarValue === "customers" && (
                  <div className="text-center text-gray-500">
                    Customers section is under development.
                  </div>
                )}
                {siderBarValue === "settings" && <Settings />}
              </div>
            </main>
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;
