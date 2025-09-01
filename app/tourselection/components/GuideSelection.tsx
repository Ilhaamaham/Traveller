import { Clock, MapPin, Star, Users } from "lucide-react";
import React from "react";

const GuideSelection = ({ guides, selectedGuide, setSelectedGuide }: any) => {
  console.log("Guides in GuideSelection:", guides);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center mb-6">
        Select Your Tour Guide
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {guides.map((guide: any) => (
          <div
            key={guide._id}
            className={`border-2 rounded-lg p-6 cursor-pointer transition-all ${
              selectedGuide?._id === guide._id
                ? "border-orange-500 ring-2 ring-orange-200"
                : "border-gray-200 hover:border-orange-300"
            }`}
            onClick={() => setSelectedGuide(guide)}
          >
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="font-semibold text-lg">
                {guide.user?.name || "Unknown"}
              </h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <MapPin className="w-4 h-4 mr-2 text-gray-500" />
                <span>
                  {guide.location.city}, {guide.location.country}
                </span>
              </div>

              <div className="flex items-center text-sm">
                <Clock className="w-4 h-4 mr-2 text-gray-500" />
                <span>{guide.experience} years experience</span>
              </div>

              <div className="flex items-center text-sm">
                <Star className="w-4 h-4 mr-2 text-yellow-400" />
                <span>
                  {guide.rating.count > 0
                    ? `${guide.rating.average.toFixed(1)} (${
                        guide.rating.count
                      } reviews)`
                    : "No reviews yet"}
                </span>
              </div>

              <div className="text-sm">
                <span className="font-medium">Languages: </span>
                <span>{guide.languages.join(", ")}</span>
              </div>

              <div className="text-sm">
                <span className="font-medium">Specializations: </span>
                <span className="capitalize">
                  {guide.specializations.join(", ")}
                </span>
              </div>

              <div className="text-sm">
                <span className="font-medium">Bio: </span>
                <span>{guide.bio}</span>
              </div>

              <div className="text-xl font-bold text-orange-500 text-center mt-4">
                ${guide.hourlyRate}/hour
              </div>

              <div className="text-xs text-center">
                <span
                  className={`px-2 py-1 rounded ${
                    guide.verificationStatus === "verified"
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {guide.verificationStatus}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default GuideSelection;
