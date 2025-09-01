import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking",
    required: true,
  },
  tourist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  guide: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Guide",
    required: true,
  },
  rating: {
    type: Number,
    required: [true, "Rating is required"],
    min: [1, "Rating must be at least 1"],
    max: [5, "Rating cannot exceed 5"],
  },
  comment: {
    type: String,
    required: [true, "Comment is required"],
    maxlength: [500, "Comment cannot exceed 500 characters"],
  },
  aspects: {
    communication: {
      type: Number,
      min: 1,
      max: 5,
    },
    knowledge: {
      type: Number,
      min: 1,
      max: 5,
    },
    punctuality: {
      type: Number,
      min: 1,
      max: 5,
    },
    friendliness: {
      type: Number,
      min: 1,
      max: 5,
    },
  },
  photos: [String], // URLs to uploaded photos
  isVisible: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Ensure one review per booking
reviewSchema.index({ booking: 1 }, { unique: true });

export default mongoose.models.Review || mongoose.model("Review", reviewSchema);
