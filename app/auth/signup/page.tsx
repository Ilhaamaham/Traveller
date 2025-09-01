"use client";
import Link from "next/link";
import React, { useState } from "react";
import { User, Eye, EyeOff, UserCheck, MapPin, Plus, X } from "lucide-react";
import { signIn } from "next-auth/react";
import { error, success } from "@/util/Toastify/toast";
import { useRouter } from "next/navigation";

interface SignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  userType: "tourist" | "guide";
}

interface GuideDetails {
  bio: string;
  experience: number;
  languages: string[];
  specializations: string[];
  hourlyRate: number;
  city: string;
  country: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

const SignupPage: React.FC = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<SignupFormData>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    userType: "tourist",
  });

  const [guideDetails, setGuideDetails] = useState<GuideDetails>({
    bio: "",
    experience: 0,
    languages: [""],
    specializations: [],
    hourlyRate: 0,
    city: "",
    country: "",
    coordinates: { lat: 0, lng: 0 },
  });

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentLanguage, setCurrentLanguage] = useState<string>("");

  const specializationOptions = [
    "adventure",
    "cultural",
    "historical",
    "nature",
    "food",
    "photography",
    "wildlife",
  ];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGuideDetailsChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setGuideDetails((prev) => ({
      ...prev,
      [name]:
        name === "experience" || name === "hourlyRate" ? Number(value) : value,
    }));
  };

  const handleUserTypeChange = (userType: "tourist" | "guide") => {
    setFormData((prev) => ({
      ...prev,
      userType,
    }));
  };

  const addLanguage = () => {
    if (
      currentLanguage.trim() &&
      !guideDetails.languages.includes(currentLanguage.trim())
    ) {
      setGuideDetails((prev) => ({
        ...prev,
        languages: [
          ...prev.languages.filter((lang) => lang !== ""),
          currentLanguage.trim(),
        ],
      }));
      setCurrentLanguage("");
    }
  };

  const removeLanguage = (index: number) => {
    setGuideDetails((prev) => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index),
    }));
  };

  const handleSpecializationChange = (specialization: string) => {
    setGuideDetails((prev) => ({
      ...prev,
      specializations: prev.specializations.includes(specialization)
        ? prev.specializations.filter((s) => s !== specialization)
        : [...prev.specializations, specialization],
    }));
  };

  const validateForm = (): boolean => {
    // Basic form validation
    if (!formData.firstName.trim()) {
      error("First name is required");
      return false;
    }
    if (!formData.lastName.trim()) {
      error("Last name is required");
      return false;
    }
    if (!formData.email.trim()) {
      error("Email is required");
      return false;
    }
    if (!formData.password) {
      error("Password is required");
      return false;
    }
    if (!formData.phone.trim()) {
      error("Phone number is required");
      return false;
    }

    // Email validation
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(formData.email)) {
      error("Please enter a valid email address");
      return false;
    }

    // Password validation
    if (formData.password.length < 6) {
      error("Password must be at least 6 characters long");
      return false;
    }

    // Password match validation
    if (formData.password !== formData.confirmPassword) {
      error("Passwords do not match");
      return false;
    }

    // Guide-specific validation
    if (formData.userType === "guide") {
      if (!guideDetails.bio.trim()) {
        error("Bio is required for guides");
        return false;
      }
      if (guideDetails.bio.length > 500) {
        error("Bio cannot exceed 500 characters");
        return false;
      }
      if (guideDetails.experience < 0) {
        error("Experience cannot be negative");
        return false;
      }
      if (guideDetails.languages.filter((lang) => lang.trim()).length === 0) {
        error("At least one language is required");
        return false;
      }
      if (guideDetails.hourlyRate <= 0) {
        error("Hourly rate must be greater than 0");
        return false;
      }
      if (!guideDetails.city.trim()) {
        error("City is required for guides");
        return false;
      }
      if (!guideDetails.country.trim()) {
        error("Country is required for guides");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/v1/user/registerUser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          phone: formData.phone.trim(),
          role: formData.userType,
          ...(formData.userType === "guide" && {
            guideDetails: {
              ...guideDetails,
              languages: guideDetails.languages.filter((lang) => lang.trim()),
            },
          }),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      success("Account created successfully!");
      router.push("/auth/login");
    } catch (err) {
      console.error("Registration error:", err);
      error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      await signIn("google", { callbackUrl: "/" });
    } catch (err) {
      error("Google sign up failed");
    }
  };

  const handleFacebookSignUp = () => {
    error("Facebook sign up not implemented yet");
  };

  return (
    <div className="mt-12 min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold text-gray-800 mb-2">
              Create Account
            </h1>
            <p className="text-gray-600 text-sm mb-1">
              Join us today! Create your account
            </p>
          </div>

          <div className="space-y-5">
            {/* User Type Tabs */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Account Type
              </label>
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => handleUserTypeChange("tourist")}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md font-medium text-sm transition-all duration-200 ${
                    formData.userType === "tourist"
                      ? "bg-white text-gray-800 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  <User className="h-4 w-4" />
                  <span>Tourist</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleUserTypeChange("guide")}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md font-medium text-sm transition-all duration-200 ${
                    formData.userType === "guide"
                      ? "bg-white text-gray-800 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  <MapPin className="h-4 w-4" />
                  <span>Guide</span>
                </button>
              </div>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  First Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="Enter your first name"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    required
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Last Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="Enter your last name"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email Address *
              </label>
              <div className="relative">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email address"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  required
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Phone Number *
              </label>
              <div className="relative">
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter password (min. 6 characters)"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Confirm Password *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm your password"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Guide-specific fields */}
            {formData.userType === "guide" && (
              <div className="space-y-5 pt-4 border-t border-gray-200">
                <h3 className="text-lg font-medium text-gray-800 mb-4">
                  Guide Information
                </h3>

                {/* Bio */}
                <div>
                  <label
                    htmlFor="bio"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Bio / About Yourself *
                  </label>
                  <div className="relative">
                    <textarea
                      id="bio"
                      name="bio"
                      value={guideDetails.bio}
                      onChange={handleGuideDetailsChange}
                      placeholder="Tell us about yourself and your guiding experience"
                      rows={4}
                      maxLength={500}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                      required
                    />
                    <div className="absolute bottom-2 right-2 text-xs text-gray-400">
                      {guideDetails.bio.length}/500
                    </div>
                  </div>
                </div>

                {/* Experience and Rate */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="experience"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Years of Experience *
                    </label>
                    <input
                      type="number"
                      id="experience"
                      name="experience"
                      value={guideDetails.experience}
                      onChange={handleGuideDetailsChange}
                      placeholder="0"
                      min="0"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="hourlyRate"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Hourly Rate (USD) *
                    </label>
                    <input
                      type="number"
                      id="hourlyRate"
                      name="hourlyRate"
                      value={guideDetails.hourlyRate}
                      onChange={handleGuideDetailsChange}
                      placeholder="0"
                      min="1"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="city"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      City *
                    </label>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={guideDetails.city}
                      onChange={handleGuideDetailsChange}
                      placeholder="Enter your city"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="country"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Country *
                    </label>
                    <input
                      type="text"
                      id="country"
                      name="country"
                      value={guideDetails.country}
                      onChange={handleGuideDetailsChange}
                      placeholder="Enter your country"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>
                </div>

                {/* Languages */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Languages Spoken *
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={currentLanguage}
                      onChange={(e) => setCurrentLanguage(e.target.value)}
                      placeholder="Add a language (e.g., English, Spanish)"
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      onKeyPress={(e) => e.key === "Enter" && addLanguage()}
                    />
                    <button
                      type="button"
                      onClick={addLanguage}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
                      aria-label="Add language"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {guideDetails.languages
                      .filter((lang) => lang.trim())
                      .map((language, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                        >
                          {language}
                          <button
                            type="button"
                            onClick={() => removeLanguage(index)}
                            className="text-blue-600 hover:text-blue-800"
                            aria-label={`Remove ${language}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                  </div>
                </div>

                {/* Specializations */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Specializations (Optional)
                  </label>
                  <p className="text-sm text-gray-500 mb-2">
                    Select the types of tours you specialize in
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {specializationOptions.map((specialization) => (
                      <button
                        key={specialization}
                        type="button"
                        onClick={() =>
                          handleSpecializationChange(specialization)
                        }
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                          guideDetails.specializations.includes(specialization)
                            ? "bg-green-100 text-green-800 border border-green-200"
                            : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                        }`}
                      >
                        {specialization.charAt(0).toUpperCase() +
                          specialization.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="cursor-pointer w-full py-3 px-4 bg-gray-800 hover:bg-gray-900 text-white font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating Account...</span>
                </div>
              ) : (
                `Create ${
                  formData.userType === "tourist" ? "Tourist" : "Guide"
                } Account`
              )}
            </button>

            {/* Already have account */}
            <div className="text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link href="/auth/login">
                <span className="text-red-500 hover:text-red-600 font-medium transition-colors duration-200 cursor-pointer">
                  Sign In
                </span>
              </Link>
            </div>

            {/* Social Sign Up (only for tourists) */}
            {formData.userType === "tourist" && (
              <>
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">OR</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleGoogleSignUp}
                    className="w-full flex items-center justify-center space-x-3 py-3 px-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-all duration-200"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Sign up with Google</span>
                  </button>

                  <button
                    onClick={handleFacebookSignUp}
                    className="w-full flex items-center justify-center space-x-3 py-3 px-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-all duration-200"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#1877F2"
                        d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                      />
                    </svg>
                    <span>Sign up with Facebook</span>
                  </button>
                </div>
              </>
            )}

            {/* Terms */}
            <div className="text-center text-xs text-gray-500 mt-6">
              By signing up you accept the{" "}
              <button className="text-blue-600 hover:text-blue-700 underline transition-colors duration-200">
                terms of use
              </button>{" "}
              and{" "}
              <button className="text-blue-600 hover:text-blue-700 underline transition-colors duration-200">
                privacy policy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
