"use client";
import React, { useEffect, useState } from "react";
import {
  ChevronRight,
  MapPin,
  Clock,
  Users,
  Calendar,
  Star,
  CreditCard,
} from "lucide-react";
import RenderPayment from "./RenderPayment";
import GuideSelection from "./GuideSelection";
import { error } from "@/util/Toastify/toast";

const TourBookingSystem = ({ setStep }: any) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedTour, setSelectedTour] = useState<any>(null);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [pickupDuration, setPickupDuration] = useState("");
  const [pickupDetails, setPickupDetails] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    country: "",
    city: "",
    address: "",
    landmark: "",
    motherLanguage: "",
    preferredLanguage: "",
    specialInstructions: "",
  });
  const [accommodation, setAccommodation] = useState("");
  const [mealPreference, setMealPreference] = useState("");
  const [selectedGuide, setSelectedGuide] = useState<any>(null);
  const [guides, setGuides] = useState<any[]>([]);
  const [dates, setDates] = useState({ startDate: "", endDate: "" });
  const [dayCount, setDayCount] = useState(0);

  useEffect(() => {
    renderGuides();
  }, []);

  // Calculate days between dates
  useEffect(() => {
    if (dates.startDate && dates.endDate) {
      const start = new Date(dates.startDate);
      const end = new Date(dates.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end day
      setDayCount(diffDays);

      // Reset tour selection when dates change
      setSelectedTour(null);
    }
  }, [dates]);

  const steps = [
    "Tour Dates",
    "Tour Selection",
    "Service Package",
    "Pickup Duration",
    "Accommodation",
    "Meal Preferences",
    "Tour Guide Selection",
    "Payment",
  ];

  // Dynamic tours based on selected day count
  const getToursForDuration = () => {
    const baseTours = [
      {
        id: 1,
        title: "Mountain Adventure",
        image:
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=200&fit=crop",
        basePrice: 99,
        rating: 4.8,
        minDays: 1,
        maxDays: 7,
        description: "Explore breathtaking mountain landscapes",
      },
      {
        id: 2,
        title: "Coastal Explorer",
        image:
          "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=200&fit=crop",
        basePrice: 89,
        rating: 4.6,
        minDays: 1,
        maxDays: 5,
        description: "Discover stunning coastal beauty",
      },
      {
        id: 3,
        title: "City Discovery",
        image:
          "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=400&h=200&fit=crop",
        basePrice: 79,
        rating: 4.7,
        minDays: 1,
        maxDays: 3,
        description: "Immerse in urban culture and history",
      },
      {
        id: 4,
        title: "Wildlife Safari",
        image:
          "https://images.unsplash.com/photo-1549366021-9f761d040a94?w=400&h=200&fit=crop",
        basePrice: 149,
        rating: 4.9,
        minDays: 2,
        maxDays: 10,
        description: "Experience incredible wildlife encounters",
      },
      {
        id: 5,
        title: "Cultural Heritage",
        image:
          "https://images.unsplash.com/photo-1539650116574-75c0c6d0b9d6?w=400&h=200&fit=crop",
        basePrice: 69,
        rating: 4.8,
        minDays: 1,
        maxDays: 6,
        description: "Dive deep into local traditions",
      },
      {
        id: 6,
        title: "Adventure Sports",
        image:
          "https://images.unsplash.com/photo-1551632811-561732d1e306?w=400&h=200&fit=crop",
        basePrice: 119,
        rating: 4.7,
        minDays: 2,
        maxDays: 8,
        description: "Thrilling outdoor adventures",
      },
    ];

    // Filter tours based on day count and calculate dynamic pricing
    return baseTours
      .filter((tour) => dayCount >= tour.minDays && dayCount <= tour.maxDays)
      .map((tour) => ({
        ...tour,
        duration: `${dayCount} ${dayCount === 1 ? "Day" : "Days"}`,
        price: `$${tour.basePrice * dayCount}`,
        pricePerDay: `$${tour.basePrice}/day`,
      }));
  };

  const servicePackages = [
    {
      id: 1,
      name: "Basic",
      pricePerDay: 0,
      features: ["Transportation", "Basic Guide"],
    },
    {
      id: 2,
      name: "Premium",
      pricePerDay: 25,
      features: ["Transportation", "Expert Guide", "Snacks", "Photos"],
    },
    {
      id: 3,
      name: "Luxury",
      pricePerDay: 50,
      features: [
        "Private Transport",
        "Personal Guide",
        "All Meals",
        "Professional Photos",
        "Souvenirs",
      ],
    },
  ];

  const getPackagesWithDynamicPricing = () => {
    return servicePackages.map((pkg) => ({
      ...pkg,
      price: `$${pkg.pricePerDay * dayCount}`,
      pricePerDay: pkg.pricePerDay === 0 ? "Free" : `$${pkg.pricePerDay}/day`,
    }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      if (setStep) setStep(steps[currentStep + 1]);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      if (setStep) setStep(steps[currentStep - 1]);
    }
  };

  const getTotalPrice = () => {
    let total = 0;
    if (selectedTour) total += parseInt(selectedTour.price.replace("$", ""));
    if (selectedPackage)
      total += parseInt(selectedPackage.price.replace("$", ""));
    return total;
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-between mb-8 px-4 overflow-x-auto">
      {steps.map((step, index) => (
        <div key={index} className="flex items-center flex-shrink-0">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              index <= currentStep
                ? "bg-orange-500 text-white"
                : "bg-gray-200 text-gray-600"
            }`}
          >
            {index + 1}
          </div>
          <span className="ml-2 text-sm font-medium text-gray-700 hidden md:block whitespace-nowrap">
            {step}
          </span>
          {index < steps.length - 1 && (
            <ChevronRight className="w-4 h-4 text-gray-300 mx-2" />
          )}
        </div>
      ))}
    </div>
  );

  const renderTourDates = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center mb-6">
        Select Your Tour Dates
      </h2>
      <div className="max-w-md mx-auto">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={dates.startDate}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) =>
                setDates((prev) => ({ ...prev, startDate: e.target.value }))
              }
              className="w-full px-4 py-3 bg-orange-50 border border-orange-100 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none transition-colors text-orange-600 font-medium"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={dates.endDate}
              min={dates.startDate || new Date().toISOString().split("T")[0]}
              onChange={(e) =>
                setDates((prev) => ({ ...prev, endDate: e.target.value }))
              }
              className="w-full px-4 py-3 bg-orange-50 border border-orange-100 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none transition-colors text-orange-600 font-medium"
            />
          </div>
          {dayCount > 0 && (
            <div className="mt-4 p-4 bg-orange-100 rounded-lg">
              <p className="text-center text-orange-800 font-medium">
                Selected Duration:{" "}
                <span className="font-bold">
                  {dayCount} {dayCount === 1 ? "Day" : "Days"}
                </span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderTourSelection = () => {
    const availableTours = getToursForDuration();

    if (availableTours.length === 0) {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-center mb-6">
            Select Your Tour Theme
          </h2>
          <div className="text-center py-8">
            <p className="text-gray-500 text-lg">
              No tours available for {dayCount}{" "}
              {dayCount === 1 ? "day" : "days"}. Please select different dates.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-center mb-6">
          Select Your Tour Theme ({dayCount} {dayCount === 1 ? "Day" : "Days"})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableTours.map((tour) => (
            <div
              key={tour.id}
              className={`border-2 rounded-lg overflow-hidden cursor-pointer transition-all ${
                selectedTour?.id === tour.id
                  ? "border-orange-500 ring-2 ring-orange-200"
                  : "border-gray-200 hover:border-orange-300"
              }`}
              onClick={() => setSelectedTour(tour)}
            >
              <img
                src={tour.image}
                alt={tour.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-2">{tour.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{tour.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {tour.duration}
                  </span>
                  <span className="flex items-center">
                    <Star className="w-4 h-4 mr-1 text-yellow-400" />
                    {tour.rating}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-xl font-bold text-orange-500">
                    {tour.price}
                  </div>
                  <div className="text-sm text-gray-500">
                    {tour.pricePerDay}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderServicePackage = () => {
    const packagesWithPricing = getPackagesWithDynamicPricing();

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-center mb-6">
          Select Your Service Package ({dayCount}{" "}
          {dayCount === 1 ? "Day" : "Days"})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packagesWithPricing.map((pkg) => (
            <div
              key={pkg.id}
              className={`border-2 rounded-lg p-6 cursor-pointer transition-all ${
                selectedPackage?.id === pkg.id
                  ? "border-orange-500 ring-2 ring-orange-200"
                  : "border-gray-200 hover:border-orange-300"
              }`}
              onClick={() => setSelectedPackage(pkg)}
            >
              <h3 className="font-semibold text-xl mb-2">{pkg.name}</h3>
              <div className="text-2xl font-bold text-orange-500 mb-1">
                {pkg.price}
              </div>
              <div className="text-sm text-gray-500 mb-4">
                {pkg.pricePerDay}
              </div>
              <ul className="space-y-2">
                {pkg.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-sm">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderPickupDuration = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center mb-6">
        Pickup Details & Duration
      </h2>
      <div className="max-w-2xl mx-auto">
        {/* Duration Selection */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            Pickup Duration
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {["15 minutes", "30 minutes", "45 minutes", "1 hour"].map(
              (duration) => (
                <label
                  key={duration}
                  className="flex items-center justify-center p-3 border rounded-lg cursor-pointer hover:bg-orange-50 text-center"
                >
                  <input
                    type="radio"
                    name="pickup"
                    value={duration}
                    checked={pickupDuration === duration}
                    onChange={(e) => setPickupDuration(e.target.value)}
                    className="mr-2"
                  />
                  <span className="font-medium text-sm">{duration}</span>
                </label>
              )
            )}
          </div>
        </div>

        {/* Personal Details */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            Personal Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={pickupDetails.fullName}
                onChange={(e) =>
                  setPickupDetails((prev) => ({
                    ...prev,
                    fullName: e.target.value,
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
                placeholder="Enter your full name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                value={pickupDetails.phoneNumber}
                onChange={(e) =>
                  setPickupDetails((prev) => ({
                    ...prev,
                    phoneNumber: e.target.value,
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
                placeholder="+1 (555) 123-4567"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                value={pickupDetails.email}
                onChange={(e) =>
                  setPickupDetails((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
                placeholder="your.email@example.com"
                required
              />
            </div>
          </div>
        </div>

        {/* Location Details */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            Pickup Location
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Country *
              </label>
              <select
                value={pickupDetails.country}
                onChange={(e) =>
                  setPickupDetails((prev) => ({
                    ...prev,
                    country: e.target.value,
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
                required
              >
                <option value="">Select Country</option>
                <option value="US">United States</option>
                <option value="UK">United Kingdom</option>
                <option value="CA">Canada</option>
                <option value="AU">Australia</option>
                <option value="DE">Germany</option>
                <option value="FR">France</option>
                <option value="IT">Italy</option>
                <option value="ES">Spain</option>
                <option value="JP">Japan</option>
                <option value="IN">India</option>
                <option value="LK">Sri Lanka</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                value={pickupDetails.city}
                onChange={(e) =>
                  setPickupDetails((prev) => ({
                    ...prev,
                    city: e.target.value,
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
                placeholder="Enter your city"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Address *
              </label>
              <textarea
                value={pickupDetails.address}
                onChange={(e) =>
                  setPickupDetails((prev) => ({
                    ...prev,
                    address: e.target.value,
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
                placeholder="Enter your complete address including street, building number, etc."
                rows={3}
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Landmark (Optional)
              </label>
              <input
                type="text"
                value={pickupDetails.landmark}
                onChange={(e) =>
                  setPickupDetails((prev) => ({
                    ...prev,
                    landmark: e.target.value,
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
                placeholder="e.g., Near Central Mall, Opposite Bank of XYZ"
              />
            </div>
          </div>
        </div>

        {/* Language Preferences */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            Language Preferences
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mother Language *
              </label>
              <select
                value={pickupDetails.motherLanguage}
                onChange={(e) =>
                  setPickupDetails((prev) => ({
                    ...prev,
                    motherLanguage: e.target.value,
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
                required
              >
                <option value="">Select Mother Language</option>
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Italian">Italian</option>
                <option value="Portuguese">Portuguese</option>
                <option value="Dutch">Dutch</option>
                <option value="Russian">Russian</option>
                <option value="Chinese">Chinese (Mandarin)</option>
                <option value="Japanese">Japanese</option>
                <option value="Korean">Korean</option>
                <option value="Arabic">Arabic</option>
                <option value="Hindi">Hindi</option>
                <option value="Sinhala">Sinhala</option>
                <option value="Tamil">Tamil</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Communication Language
              </label>
              <select
                value={pickupDetails.preferredLanguage}
                onChange={(e) =>
                  setPickupDetails((prev) => ({
                    ...prev,
                    preferredLanguage: e.target.value,
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
              >
                <option value="">Select Preferred Language</option>
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Italian">Italian</option>
                <option value="Portuguese">Portuguese</option>
                <option value="Dutch">Dutch</option>
                <option value="Russian">Russian</option>
                <option value="Chinese">Chinese (Mandarin)</option>
                <option value="Japanese">Japanese</option>
                <option value="Korean">Korean</option>
                <option value="Arabic">Arabic</option>
                <option value="Hindi">Hindi</option>
                <option value="Sinhala">Sinhala</option>
                <option value="Tamil">Tamil</option>
                <option value="Same as Mother Language">
                  Same as Mother Language
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Special Instructions */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            Special Instructions
          </h3>
          <textarea
            value={pickupDetails.specialInstructions}
            onChange={(e) =>
              setPickupDetails((prev) => ({
                ...prev,
                specialInstructions: e.target.value,
              }))
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none"
            placeholder="Any special requirements, accessibility needs, or additional pickup instructions..."
            rows={4}
          />
        </div>

        {/* Summary Card */}
        {pickupDuration && pickupDetails.fullName && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h4 className="font-semibold text-orange-800 mb-2">
              Pickup Summary
            </h4>
            <div className="text-sm text-orange-700 space-y-1">
              <p>
                <span className="font-medium">Duration:</span> {pickupDuration}
              </p>
              <p>
                <span className="font-medium">Name:</span>{" "}
                {pickupDetails.fullName}
              </p>
              <p>
                <span className="font-medium">Location:</span>{" "}
                {pickupDetails.city}, {pickupDetails.country}
              </p>
              <p>
                <span className="font-medium">Language:</span>{" "}
                {pickupDetails.motherLanguage}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderAccommodation = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center mb-6">Accommodation</h2>
      <div className="max-w-md mx-auto">
        <div className="space-y-4">
          {["Hotel", "Resort", "Hostel", "Apartment", "No Accommodation"].map(
            (type) => (
              <label
                key={type}
                className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-orange-50"
              >
                <input
                  type="radio"
                  name="accommodation"
                  value={type}
                  checked={accommodation === type}
                  onChange={(e) => setAccommodation(e.target.value)}
                  className="mr-3"
                />
                <span className="font-medium">{type}</span>
              </label>
            )
          )}
        </div>
      </div>
    </div>
  );

  const renderMealPreferences = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center mb-6">Meal Preferences</h2>
      <div className="max-w-md mx-auto">
        <div className="space-y-4">
          {[
            "Vegetarian",
            "Vegan",
            "Halal",
            "Kosher",
            "No Restrictions",
            "Gluten-Free",
          ].map((meal) => (
            <label
              key={meal}
              className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-orange-50"
            >
              <input
                type="radio"
                name="meal"
                value={meal}
                checked={mealPreference === meal}
                onChange={(e) => setMealPreference(e.target.value)}
                className="mr-3"
              />
              <span className="font-medium">{meal}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderGuides = async () => {
    try {
      const response = await fetch("/api/v1/guides/getAllGuides");

      if (!response.ok) {
        throw new Error("Failed to fetch guides");
      }
      const data = await response.json();
      if (!data || !data.data || data.data.length === 0) {
        throw new Error("No guides found");
      }

      setGuides(data.data);
    } catch (err) {
      console.error("Error rendering guides:", err);
      error("Failed to load guides. Please try again later.");
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderTourDates();
      case 1:
        return renderTourSelection();
      case 2:
        return renderServicePackage();
      case 3:
        return renderPickupDuration();
      case 4:
        return renderAccommodation();
      case 5:
        return renderMealPreferences();
      case 6:
        return (
          <GuideSelection
            guides={guides}
            selectedGuide={selectedGuide}
            setSelectedGuide={setSelectedGuide}
          />
        );
      case 7:
        return (
          <RenderPayment
            selectedGuide={selectedGuide}
            selectedPackage={selectedPackage}
            selectedTour={selectedTour}
            pickupDuration={pickupDuration}
            pickupDetails={pickupDetails}
            accommodation={accommodation}
            mealPreference={mealPreference}
            startDate={dates.startDate}
            endDate={dates.endDate}
          />
        );
      default:
        return renderTourDates();
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return dates.startDate !== "" && dates.endDate !== "";
      case 1:
        return selectedTour !== null;
      case 2:
        return selectedPackage !== null;
      case 3:
        return (
          pickupDuration !== "" &&
          pickupDetails.fullName !== "" &&
          pickupDetails.phoneNumber !== "" &&
          pickupDetails.email !== "" &&
          pickupDetails.country !== "" &&
          pickupDetails.city !== "" &&
          pickupDetails.address !== "" &&
          pickupDetails.motherLanguage !== ""
        );
      case 4:
        return accommodation !== "";
      case 5:
        return mealPreference !== "";
      case 6:
        return selectedGuide !== null;
      case 7:
        return true;
      default:
        return false;
    }
  };

  const showNavigation = true;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {renderStepIndicator()}

        {showNavigation && (
          <div className="flex justify-between mb-8">
            <button
              onClick={prevStep}
              disabled={currentStep === 0}
              className={`px-6 py-3 rounded-lg font-medium ${
                currentStep === 0
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-gray-300 text-gray-700 hover:bg-gray-400"
              }`}
            >
              Previous
            </button>

            <button
              onClick={nextStep}
              disabled={!canProceed()}
              className={`px-6 py-3 rounded-lg font-medium ${
                !canProceed()
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-orange-500 text-white hover:bg-orange-600"
              }`}
            >
              Next
            </button>
          </div>
        )}

        {currentStep !== 7 && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            {renderCurrentStep()}
          </div>
        )}

        {currentStep === 7 && renderCurrentStep()}
      </div>
    </div>
  );
};

export default TourBookingSystem;
