"use client";

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { Guide, Tourist, AdminContextType } from "./types";

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
};

export const AdminProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [tourists, setTourists] = useState<Tourist[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([fetchAllGuides(), fetchAllTourists()]);
    };
    fetchData();
  }, []);

  const fetchAllGuides = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/v1/guides/getAllGuides");

      if (!response.ok) {
        throw new Error(`Failed to fetch guides: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Fetched guides:", data.data);

      if (data.data && Array.isArray(data.data)) {
        setGuides(data.data);
      } else {
        console.warn("Invalid guides data structure:", data);
        setGuides([]);
      }
    } catch (error) {
      console.error("Error fetching guides:", error);
      setError(
        error instanceof Error ? error.message : "Failed to fetch guides"
      );
      setGuides([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllTourists = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/v1/tourists/getAllTourists");

      if (!response.ok) {
        throw new Error(`Failed to fetch tourists: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Fetched tourists:", data.data);

      if (data.data && Array.isArray(data.data)) {
        setTourists(data.data);
      } else {
        console.warn("Invalid tourists data structure:", data);
        setTourists([]);
      }
    } catch (error) {
      console.error("Error fetching tourists:", error);
      setError(
        error instanceof Error ? error.message : "Failed to fetch tourists"
      );
      setTourists([]);
    } finally {
      setLoading(false);
    }
  };

  const addGuide = (guide: Omit<Guide, "_id" | "createdAt" | "__v">) => {
    const newGuide: Guide = {
      ...guide,
      _id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      __v: 0,
    };
    setGuides((prev) => [...prev, newGuide]);
  };

  const updateGuide = (id: string, updatedGuide: Partial<Guide>) => {
    setGuides((prev) =>
      prev.map((guide) =>
        guide._id === id ? { ...guide, ...updatedGuide } : guide
      )
    );
  };

  const deleteGuide = (id: string) => {
    setGuides((prev) => prev.filter((guide) => guide._id !== id));
  };

  const addTourist = (tourist: Omit<Tourist, "_id">) => {
    const newTourist: Tourist = {
      ...tourist,
      _id: Date.now().toString(),
    };
    setTourists((prev) => [...prev, newTourist]);
  };

  const updateTourist = (id: string, updatedTourist: Partial<Tourist>) => {
    setTourists((prev) =>
      prev.map((tourist) =>
        tourist._id === id ? { ...tourist, ...updatedTourist } : tourist
      )
    );
  };

  const deleteTourist = (id: string) => {
    setTourists((prev) => prev.filter((tourist) => tourist._id !== id));
  };

  const value: AdminContextType = {
    guides,
    tourists,
    loading,
    error,
    fetchAllGuides,
    fetchAllTourists,
    addGuide,
    updateGuide,
    deleteGuide,
    addTourist,
    updateTourist,
    deleteTourist,
  };

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
};
