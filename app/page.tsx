"use client";
import React from "react";
import Homepage from "@/components/Homepage";
import Link from "next/link";

const HomePage: React.FC = () => {
  return (
    <>
      {/* Hero Section */}
      <main className="relative min-h-screen overflow-hidden">
        {/* Background Image */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: "url('/frontImage.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-black/30"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 min-h-screen flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left Content - Hero Text */}
              <div className="text-left space-y-8 relative">
                <div className="space-y-4">
                  <h1 className="text-5xl md:text-6xl xl:text-7xl font-bold text-white leading-tight">
                    Life is a journey
                  </h1>
                  <h2 className="text-5xl md:text-6xl xl:text-7xl font-bold text-white leading-tight">
                    Not a destination.
                  </h2>
                </div>

                <p className="text-xl text-white/80 max-w-lg leading-relaxed">
                  Discover breathtaking destinations, create unforgettable
                  memories, and embark on adventures that will last a lifetime.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href={"/tourselection"} className="w-full sm:w-auto">
                    <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                      Start Your Tour
                    </button>
                  </Link>
                  <button className="border-2 border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300">
                    Learn More
                  </button>
                </div>

                {/* Decorative Stars */}
                <div className="absolute -left-4 bottom-20 animate-pulse">
                  <StarIcon className="w-6 h-6 text-orange-400/60" />
                </div>
                <div className="absolute left-12 bottom-32 animate-pulse delay-1000">
                  <StarIcon className="w-4 h-4 text-white/40" />
                </div>
                <div className="absolute -left-8 bottom-40 animate-pulse delay-500">
                  <StarIcon className="w-3 h-3 text-orange-300/50" />
                </div>
              </div>

              {/* Right Content - Boat Image */}
              <div className="hidden lg:block relative">
                <div className="relative group">
                  <div
                    className="w-full h-96 xl:h-[500px] rounded-2xl relative overflow-hidden shadow-2xl transform transition-transform duration-500 group-hover:scale-105"
                    style={{
                      backgroundImage: "url('/boat.png')",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                    }}
                  >
                    {/* Subtle overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl"></div>

                    {/* Optional floating badge */}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-full">
                      <span className="text-sm font-semibold text-gray-800">
                        Featured
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
          <div className="animate-bounce">
            <svg
              className="w-6 h-6 text-white/60"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </div>
        </div>
      </main>

      {/* Additional Content */}
      <Homepage />
    </>
  );
};

// Star Icon Component
const StarIcon: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

export default HomePage;
