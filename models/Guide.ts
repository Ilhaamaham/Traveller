import mongoose from "mongoose";

const guideSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  bio: {
    type: String,
    required: [true, "Bio is required"],
    maxlength: [500, "Bio cannot exceed 500 characters"],
  },
  experience: {
    type: Number,
    required: [true, "Experience is required"],
    min: [0, "Experience cannot be negative"],
  },
  languages: [
    {
      type: String,
      required: true,
    },
  ],
  specializations: [
    {
      type: String,
      enum: [
        "adventure",
        "cultural",
        "historical",
        "nature",
        "food",
        "photography",
        "wildlife",
      ],
    },
  ],
  hourlyRate: {
    type: Number,
    required: [true, "Hourly rate is required"],
    min: [0, "Rate cannot be negative"],
  },
  availability: [
    {
      date: {
        type: Date,
        required: true,
      },
      timeSlots: [
        {
          startTime: String,
          endTime: String,
          isBooked: {
            type: Boolean,
            default: false,
          },
        },
      ],
    },
  ],
  location: {
    city: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    coordinates: {
      lat: Number,
      lng: Number,
    },
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    count: {
      type: Number,
      default: 0,
    },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  verificationStatus: {
    type: String,
    enum: ["pending", "verified", "rejected"],
    default: "pending",
  },
  documents: [
    {
      type: String, // URLs to uploaded documents
      name: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Guide || mongoose.model("Guide", guideSchema);
