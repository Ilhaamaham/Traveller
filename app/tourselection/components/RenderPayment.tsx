"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Shield,
  Lock,
  CreditCard,
  CheckCircle,
  X,
  Info,
} from "lucide-react";
import { useSession } from "next-auth/react";

// Keep your original imports
const { success, error } = require("react-toastify").toast;
declare global {
  interface Window {
    payhere: any;
  }
}

const RenderPayment = ({
  selectedGuide,
  selectedPackage,
  selectedTour,
  pickupDuration,
  accommodation,
  mealPreference,
  startDate,
  endDate,
  pickupDetails,
}: any) => {
  // Keep your original useSession implementation
  const { data: session } = useSession();
  const touristId = session?.user?.id;

  // Your original state + new UI state
  const [isApplied, setIsApplied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  // New UI-only states
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("card");

  // Your original price calculations
  const tourPrice = selectedTour
    ? parseInt(selectedTour.price.replace("$", ""))
    : 0;
  const packagePrice = selectedPackage
    ? parseInt(selectedPackage.price.replace("$", ""))
    : 0;
  const discountAmount = isApplied ? 20 : 0;
  const tax = 15;
  const totalAmount = tourPrice + packagePrice - discountAmount + tax;

  // Your original useEffect for PayHere script
  useEffect(() => {
    // Load PayHere script
    const script = document.createElement("script");
    script.src = "https://www.payhere.lk/lib/payhere.js";
    script.async = true;

    script.onload = () => {
      // Initialize PayHere event listeners
      window.payhere.onCompleted = async function onCompleted(
        paymentId: string
      ) {
        console.log("Payment completed. Payment ID:", paymentId);
        try {
          const response = await fetch("/api/v1/bookings/updatePaymentStatus", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              paymentId,
              bookingId: session?.user?.id,
              status: "paid",
            }),
          });

          if (!response.ok) {
            error("Payment processing failed");
            return;
          }

          const data = await response.json();
          if (data.success) {
            success("Payment completed successfully");
            window.location.href = "/payment/success";
          } else {
            alert("Payment verification failed");
            error("Payment verification failed");
          }
        } catch (err) {
          console.error("Payment completion error:", err);
          error("An error occurred while verifying payment");
        }
      };

      window.payhere.onDismissed = function onDismissed() {
        error("Payment dismissed");
        alert("You dismissed the payment window");
      };

      window.payhere.onError = function onError(err: string) {
        error(`Payment error: ${err}`);
        alert("An error occurred during the payment process");
      };
    };

    scriptRef.current = script;
    document.body.appendChild(script);

    return () => {
      if (scriptRef.current) {
        document.body.removeChild(scriptRef.current);
      }
    };
  }, []);

  // Your original handleBooking function - UNCHANGED
  const handleBooking = async () => {
    if (!touristId) {
      error("Please log in to proceed with the booking.");
      return;
    }

    setIsLoading(true);
    try {
      const bookingData = {
        selectedGuide,
        selectedPackage,
        selectedTour,
        pickupDuration,
        accommodation,
        mealPreference,
        startDate,
        endDate,
        totalAmount,
        pickupDetails,
        touristId,
      };

      const response = await fetch("/api/v1/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        throw new Error("Failed to initialize payment");
      }

      const { payhereData } = await response.json();
      window.payhere.startPayment(payhereData);
    } catch (err) {
      console.error("Booking error:", err);
      error(
        "An error occurred while processing your payment. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // New UI component for confirmation modal
  const ConfirmationModal = () => {
    if (!showConfirmation) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Confirm Payment
            </h3>
            <button
              onClick={() => setShowConfirmation(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              You are about to pay <strong>${totalAmount.toFixed(2)}</strong>{" "}
              for your tour booking.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start">
                <Info className="text-blue-500 mt-0.5 mr-2" size={16} />
                <div className="text-sm text-blue-800">
                  <p className="font-semibold mb-1">Payment Security</p>
                  <p>
                    Your payment is processed securely through PayHere. We do
                    not store your payment information.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => setShowConfirmation(false)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setShowConfirmation(false);
                handleBooking(); // Call your original function
              }}
              disabled={isLoading}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              {isLoading ? "Processing..." : "Confirm & Pay"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          {/* Enhanced Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Secure Payment
            </h1>
            <p className="text-gray-600">
              Complete your booking with confidence
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Side - Enhanced Payment Form */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
              {/* Security Badge */}
              <div className="flex items-center mb-6 bg-green-50 p-3 rounded-lg">
                <Shield className="text-green-500 mr-2" size={24} />
                <span className="text-sm font-medium text-green-800">
                  SSL Encrypted & Secure Payment
                </span>
              </div>

              {/* Login Check */}
              {!touristId && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start">
                    <AlertCircle
                      className="text-red-500 mt-0.5 mr-2"
                      size={20}
                    />
                    <div>
                      <h4 className="text-red-800 font-semibold mb-1">
                        Authentication Required
                      </h4>
                      <p className="text-red-700 text-sm">
                        Please log in to proceed with your booking.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Method Selection */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Select Payment Method
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 hover:border-orange-300 transition-all">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === "card"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-3 text-orange-500"
                    />
                    <CreditCard className="text-gray-400 mr-3" size={20} />
                    <div>
                      <p className="font-medium text-gray-900">
                        Credit/Debit Card
                      </p>
                      <p className="text-sm text-gray-500">
                        Visa, Mastercard, Amex accepted
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 hover:border-orange-300 transition-all">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank"
                      checked={paymentMethod === "bank"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-3 text-orange-500"
                    />
                    <div className="w-5 h-5 bg-blue-500 rounded mr-3"></div>
                    <div>
                      <p className="font-medium text-gray-900">
                        Online Banking
                      </p>
                      <p className="text-sm text-gray-500">
                        Direct bank transfer
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Discount Section */}
              <div className="mb-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      Special Discount
                    </h4>
                    <p className="text-sm text-gray-600">
                      Save $20 on your booking
                    </p>
                  </div>
                  <button
                    onClick={() => setIsApplied(!isApplied)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isApplied
                        ? "bg-green-500 text-white"
                        : "bg-orange-500 text-white hover:bg-orange-600"
                    }`}
                  >
                    {isApplied ? "Applied!" : "Apply"}
                  </button>
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="mb-6">
                <label className="flex items-start cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-1 mr-3 text-orange-500"
                  />
                  <span className="text-sm text-gray-600">
                    I agree to the{" "}
                    <a
                      href="#"
                      className="text-orange-500 hover:underline font-medium"
                    >
                      Terms and Conditions
                    </a>{" "}
                    and{" "}
                    <a
                      href="#"
                      className="text-orange-500 hover:underline font-medium"
                    >
                      Privacy Policy
                    </a>
                  </span>
                </label>
              </div>

              {/* Security Notice */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <Lock className="text-gray-400 mt-0.5 mr-2" size={16} />
                  <div className="text-sm text-gray-600">
                    <p className="font-semibold mb-1 text-gray-900">
                      Your payment is secure
                    </p>
                    <p>
                      We use industry-standard encryption to protect your
                      payment information. Your data is processed securely
                      through PayHere.
                    </p>
                  </div>
                </div>
              </div>

              {/* Enhanced Pay Button */}
              <button
                onClick={() => {
                  if (!touristId) {
                    error("Please log in to proceed with the booking.");
                    return;
                  }
                  if (!agreedToTerms) {
                    error(
                      "Please agree to the terms and conditions to proceed."
                    );
                    return;
                  }
                  setShowConfirmation(true);
                }}
                disabled={isLoading || !touristId}
                className={`w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 ${
                  isLoading || !touristId
                    ? "opacity-50 cursor-not-allowed"
                    : "shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Lock size={20} />
                    <span>Pay ${totalAmount.toFixed(2)} Securely</span>
                  </>
                )}
              </button>

              <p className="text-center text-xs text-gray-500 mt-4">
                🔒 Powered by PayHere - Sri Lanka's #1 Payment Gateway
              </p>
            </div>

            {/* Right Side - Enhanced Order Summary */}
            <div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-8 rounded-2xl border border-orange-200 shadow-lg">
                {/* Total Amount Header */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-gray-600 text-sm">Total Amount</p>
                    <CheckCircle className="text-green-500" size={20} />
                  </div>
                  <p className="text-4xl font-bold text-gray-900">
                    ${totalAmount.toFixed(2)}
                  </p>
                  {session?.user?.name && (
                    <p className="text-sm text-gray-600 mt-1">
                      For {session.user.name}
                    </p>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Tour Details */}
                  {selectedTour && (
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 mb-1">
                            {selectedTour.title}
                          </h3>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p>📅 Duration: {selectedTour.duration}</p>
                            <p>⭐ Rating: {selectedTour.rating}</p>
                            {startDate && (
                              <p>
                                🗓️ Start:{" "}
                                {new Date(startDate).toLocaleDateString()}
                              </p>
                            )}
                            {endDate && (
                              <p>
                                🗓️ End: {new Date(endDate).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                        <p className="font-bold text-orange-600 text-lg ml-4">
                          {selectedTour.price}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Package Details */}
                  {selectedPackage && (
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 mb-1">
                            {selectedPackage.name} Package
                          </h3>
                          <div className="text-sm text-gray-600">
                            <p>
                              ✅ Includes:{" "}
                              {selectedPackage.features.slice(0, 2).join(", ")}
                              {selectedPackage.features.length > 2 && "..."}
                            </p>
                          </div>
                        </div>
                        <p className="font-bold text-orange-600 text-lg ml-4">
                          {selectedPackage.price}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Guide Details */}
                  {selectedGuide && (
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 mb-1">
                            👨‍🦳 Guide: {selectedGuide.user.name}
                          </h3>
                          <div className="text-sm text-gray-600">
                            <p>🎓 {selectedGuide.experience} experience</p>
                            <p>🗣️ {selectedGuide.languages.join(", ")}</p>
                          </div>
                        </div>
                        <p className="font-bold text-orange-600 text-lg ml-4">
                          ${selectedGuide.hourlyRate}/hr
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Additional Details */}
                  {(pickupDuration || accommodation || mealPreference) && (
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <h4 className="font-semibold text-gray-900 mb-2">
                        Additional Services
                      </h4>
                      <div className="text-sm text-gray-600 space-y-1">
                        {pickupDuration && (
                          <p>🚗 Pickup Duration: {pickupDuration}</p>
                        )}
                        {accommodation && (
                          <p>🏨 Accommodation: {accommodation}</p>
                        )}
                        {mealPreference && (
                          <p>🍽️ Meal Preference: {mealPreference}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Cost Breakdown */}
                  <div className="bg-white p-4 rounded-xl shadow-sm">
                    <h4 className="font-semibold text-gray-900 mb-3">
                      Cost Breakdown
                    </h4>
                    <div className="space-y-2 text-sm">
                      {selectedTour && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Tour</span>
                          <span className="text-gray-900">
                            ${tourPrice.toFixed(2)}
                          </span>
                        </div>
                      )}
                      {selectedPackage && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Package</span>
                          <span className="text-gray-900">
                            ${packagePrice.toFixed(2)}
                          </span>
                        </div>
                      )}
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>🎉 Discount Applied</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          Tax & Service Fees
                        </span>
                        <span className="text-gray-900">${tax.toFixed(2)}</span>
                      </div>
                      <hr className="border-gray-300 my-2" />
                      <div className="flex justify-between font-bold text-lg text-gray-900">
                        <span>Total</span>
                        <span className="text-orange-600">
                          ${totalAmount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Cancellation Policy */}
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
                    <h4 className="font-semibold text-blue-900 mb-2">
                      📋 Cancellation Policy
                    </h4>
                    <p className="text-sm text-blue-800">
                      Free cancellation up to 24 hours before the tour starts.
                      50% refund for cancellations within 24 hours.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmationModal />
    </>
  );
};

export default RenderPayment;
