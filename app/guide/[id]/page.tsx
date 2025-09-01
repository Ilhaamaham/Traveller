"use client";
import Dashboard from "./components/Dashboard";
import { AppProvider } from "./GuideContext";
import React from "react";

// Main App Component
const App: React.FC = () => {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
};

export default App;
