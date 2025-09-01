"use client";
import React from "react";
import { useApp } from "../GuideContext";
import DisputeCard from "./DisputeCard";

const DisputesSection: React.FC = () => {
  const { disputes } = useApp();

  return (
    <section className="mb-8">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Disputes</h2>

      <div className="space-y-4">
        {disputes.map((dispute) => (
          <DisputeCard key={dispute.id} dispute={dispute} />
        ))}
      </div>
    </section>
  );
};
export default DisputesSection;
