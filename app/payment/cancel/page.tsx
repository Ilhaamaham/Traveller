"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const CancelPage = () => {
  const router = useRouter();
  const [countdown, setCountdown] = useState(10);
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    // Trigger animation after component mounts
    setIsAnimated(true);

    // Countdown timer - give users more time to read and decide
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push("/tourselection");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-amber-50 flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-red-100/20 to-transparent rounded-full animate-pulse"></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-orange-100/20 to-transparent rounded-full animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 max-w-md w-full">
        {/* Cancel Card */}
        <div
          className={`bg-white rounded-2xl shadow-2xl p-8 text-center transform transition-all duration-1000 ${
            isAnimated
              ? "scale-100 opacity-100 translate-y-0"
              : "scale-95 opacity-0 translate-y-8"
          }`}
        >
          {/* Cancel Icon with Animation */}
          <div className="relative mb-6">
            <div
              className={`w-20 h-20 mx-auto bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center transform transition-all duration-700 delay-300 ${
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>

            {/* Animated ring around icon */}
            <div
              className={`absolute inset-0 w-20 h-20 border-4 border-red-200 rounded-full animate-ping ${
                isAnimated ? "opacity-75" : "opacity-0"
              }`}
            ></div>
          </div>

          {/* Cancel Message */}
          <div
            className={`transition-all duration-700 delay-500 ${
              isAnimated
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Payment Cancelled
            </h1>
            <p className="text-gray-600 text-lg mb-6">
              😔 No worries, your booking was not processed
            </p>
          </div>

          {/* Information Card */}
          <div
            className={`bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-4 mb-6 transition-all duration-700 delay-700 ${
              isAnimated
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
          >
            <div className="flex items-center justify-center space-x-2 text-amber-700 mb-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-semibold">No Payment Processed</span>
            </div>
            <p className="text-sm text-gray-600">
              Your payment method was not charged. You can try again with a
              different payment method.
            </p>
          </div>

          {/* Reasons for cancellation */}
          <div
            className={`text-left mb-6 transition-all duration-700 delay-900 ${
              isAnimated
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
          >
            <h3 className="font-semibold text-gray-800 mb-3 text-center">
              Common reasons for cancellation:
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                <span>Insufficient funds</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                <span>Cancelled by user</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                <span>Payment method declined</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                <span>Technical issue</span>
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div
            className={`space-y-3 transition-all duration-700 delay-1100 ${
              isAnimated
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
          >
            <button
              onClick={() => router.push("/tourselection")}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
            >
              Try Payment Again
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => router.push("/")}
                className="border-2 border-gray-300 text-gray-700 py-2 px-4 rounded-xl font-medium hover:border-gray-400 hover:bg-gray-50 transform hover:scale-105 transition-all duration-200 text-sm"
              >
                Browse Tours
              </button>

              <button
                onClick={() => router.push("/contact")}
                className="border-2 border-orange-300 text-orange-700 py-2 px-4 rounded-xl font-medium hover:border-orange-400 hover:bg-orange-50 transform hover:scale-105 transition-all duration-200 text-sm"
              >
                Need Help?
              </button>
            </div>
          </div>

          {/* Auto-redirect countdown */}
          <div
            className={`mt-6 transition-all duration-700 delay-1300 ${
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
              <span>Auto-redirecting in {countdown}s</span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
              <div
                className="bg-gradient-to-r from-red-500 to-orange-500 h-1 rounded-full transition-all duration-1000 ease-linear"
                style={{ width: `${((10 - countdown) / 10) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Floating elements */}
        <div className="absolute -top-4 -right-4">
          <div
            className={`w-8 h-8 bg-red-400 rounded-full flex items-center justify-center transform transition-all duration-1000 delay-1400 ${
              isAnimated ? "scale-100 rotate-0" : "scale-0 rotate-180"
            }`}
          >
            <span className="text-xl">💔</span>
          </div>
        </div>

        <div className="absolute -bottom-4 -left-4">
          <div
            className={`w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center transform transition-all duration-1000 delay-1600 ${
              isAnimated ? "scale-100 rotate-0" : "scale-0 -rotate-180"
            }`}
          >
            <span className="text-sm">🔄</span>
          </div>
        </div>
      </div>

      {/* Support contact info */}
      <div
        className={`fixed bottom-4 left-1/2 transform -translate-x-1/2 transition-all duration-1000 delay-1800 ${
          isAnimated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <div className="bg-white/80 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg">
          <p className="text-xs text-gray-600">
            Need assistance? Contact our support team 24/7
          </p>
        </div>
      </div>
    </div>
  );
};

export default CancelPage;
