"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "next-auth/react";

const SuccessPage = () => {
  const router = useRouter();
  const [userId, setuserId] = useState<any>("");

  useEffect(() => {
    async function session() {
      const session = await getSession();
      setuserId(session?.user.id);
    }
    session();
  }, [userId]);

  const [countdown, setCountdown] = useState(5);
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    // Trigger animation after component mounts
    setIsAnimated(true);

    // Countdown timer
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push(`/myRides/${userId}`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router, userId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-emerald-100/30 to-transparent rounded-full animate-pulse"></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-teal-100/30 to-transparent rounded-full animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 max-w-md w-full">
        {/* Success Card */}
        <div
          className={`bg-white rounded-2xl shadow-2xl p-8 text-center transform transition-all duration-1000 ${
            isAnimated
              ? "scale-100 opacity-100 translate-y-0"
              : "scale-95 opacity-0 translate-y-8"
          }`}
        >
          {/* Success Icon with Animation */}
          <div className="relative mb-6">
            <div
              className={`w-20 h-20 mx-auto bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center transform transition-all duration-700 delay-300 ${
                isAnimated ? "scale-100 rotate-0" : "scale-0 rotate-180"
              }`}
            >
              <svg
                className="w-10 h-10 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            {/* Animated ring around icon */}
            <div
              className={`absolute inset-0 w-20 h-20 border-4 border-emerald-200 rounded-full animate-ping ${
                isAnimated ? "opacity-75" : "opacity-0"
              }`}
            ></div>
          </div>

          {/* Success Message */}
          <div
            className={`transition-all duration-700 delay-500 ${
              isAnimated
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Payment Successful!
            </h1>
            <p className="text-gray-600 text-lg mb-6">
              🎉 Your booking has been confirmed
            </p>
          </div>

          {/* Booking Details */}
          <div
            className={`bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 mb-6 transition-all duration-700 delay-700 ${
              isAnimated
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
          >
            <div className="flex items-center justify-center space-x-2 text-emerald-700 mb-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-semibold">Booking Confirmed</span>
            </div>
            <p className="text-sm text-gray-600">
              You'll receive a confirmation email shortly with all your trip
              details.
            </p>
          </div>

          {/* Action Buttons */}
          <div
            className={`space-y-3 transition-all duration-700 delay-900 ${
              isAnimated
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
          >
            <button
              onClick={() => router.push(`/myRides/${userId}`)}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-emerald-700 hover:to-teal-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
            >
              View My Bookings
            </button>

            <button
              onClick={() => router.push("/")}
              className="w-full border-2 border-gray-300 text-gray-700 py-3 px-6 rounded-xl font-medium hover:border-gray-400 hover:bg-gray-50 transform hover:scale-105 transition-all duration-200"
            >
              Continue Exploring
            </button>
          </div>

          {/* Auto-redirect countdown */}
          <div
            className={`mt-6 transition-all duration-700 delay-1100 ${
              isAnimated ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
              <svg
                className="w-4 h-4 animate-spin"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span>Redirecting to your bookings in {countdown}s</span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-1 rounded-full transition-all duration-1000 ease-linear"
                style={{ width: `${((5 - countdown) / 5) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Floating success elements */}
        <div className="absolute -top-4 -right-4">
          <div
            className={`w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center transform transition-all duration-1000 delay-1200 ${
              isAnimated ? "scale-100 rotate-0" : "scale-0 rotate-180"
            }`}
          >
            <span className="text-xl">🎉</span>
          </div>
        </div>

        <div className="absolute -bottom-4 -left-4">
          <div
            className={`w-6 h-6 bg-pink-400 rounded-full flex items-center justify-center transform transition-all duration-1000 delay-1400 ${
              isAnimated ? "scale-100 rotate-0" : "scale-0 -rotate-180"
            }`}
          >
            <span className="text-sm">✨</span>
          </div>
        </div>
      </div>

      {/* Confetti-like floating elements */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className={`absolute w-2 h-2 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-1000 ${
              isAnimated ? "animate-bounce" : "opacity-0"
            }`}
            style={{
              left: `${20 + i * 15}%`,
              top: `${20 + (i % 2) * 30}%`,
              animationDelay: `${i * 200}ms`,
              animationDuration: `${2 + i * 0.5}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default SuccessPage;
