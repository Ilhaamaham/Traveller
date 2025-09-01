import { useApp } from "../GuideContext";
import RequestCard from "./RequestCard";
import React from "react";

const RequestsSection: React.FC = () => {
  const { requests } = useApp();

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">Requests</h2>
        <button className="text-blue-600 hover:text-blue-800">More</button>
      </div>

      <div className="space-y-4">
        {requests.map((request) => (
          <RequestCard key={request.id} request={request} />
        ))}
      </div>
    </section>
  );
};
export default RequestsSection;
