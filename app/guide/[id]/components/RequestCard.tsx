import { useApp } from "../GuideContext";
import React from "react";

interface Request {
  id: string;
  payment: string;
  name: string;
  package: string;
  count: number;
}

const RequestCard: React.FC<{ request: Request }> = ({ request }: any) => {
  const { acceptRequest, declineRequest } = useApp();

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between">
        <div className="grid grid-cols-2 gap-4 flex-1">
          <div>
            <div className="text-sm">
              <span className="font-medium">Payment:</span> {request.payment}
            </div>
            <div className="text-sm">
              <span className="font-medium">Name:</span> {request.name}
            </div>
          </div>
          <div>
            <div className="text-sm">
              <span className="font-medium">Package:</span> {request.package}
            </div>
            <div className="text-sm">
              <span className="font-medium">Count:</span> {request.count} Person
            </div>
          </div>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => acceptRequest(request.id)}
            className="bg-orange-400 text-white px-4 py-2 rounded-md hover:bg-orange-500 transition-colors"
          >
            Accept
          </button>
          <button
            onClick={() => declineRequest(request.id)}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
};
export default RequestCard;
