import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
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
  selectedTour: {
    id: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    image: String,
    basePrice: {
      type: Number,
      required: true,
    },
    rating: Number,
    minDays: Number,
    maxDays: Number,
    description: String,
    duration: String,
    price: String,
    pricePerDay: String,
  },
  selectedPackage: {
    id: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    pricePerDay: String,
    features: [String],
    price: String,
  },
  startDate: {
    type: Date,
    required: [true, "Start date is required"],
  },
  endDate: {
    type: Date,
    required: [true, "End date is required"],
  },
  accommodation: {
    type: String,
    enum: ["Hotel", "Resort", "Hostel", "Guesthouse", "Homestay"],
    required: true,
  },
  mealPreference: {
    type: String,
    enum: ["Vegetarian", "Non-Vegetarian", "Vegan", "Halal", "No Preference"],
    required: true,
  },
  pickupDuration: {
    type: String,
    required: true,
  },
  pickupDetails: {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
    },
    phoneNumber: {
      type: String,
      required: [true, "Phone number is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },
    country: {
      type: String,
      required: [true, "Country is required"],
    },
    city: {
      type: String,
      required: [true, "City is required"],
    },
    address: {
      type: String,
      required: [true, "Address is required"],
    },
    landmark: String,
    motherLanguage: {
      type: String,
      required: [true, "Mother language is required"],
    },
    preferredLanguage: {
      type: String,
      required: [true, "Preferred language is required"],
    },
    specialInstructions: String,
  },
  meetingPoint: {
    address: String,
    coordinates: {
      lat: Number,
      lng: Number,
    },
  },
  totalAmount: {
    type: Number,
    required: [true, "Total amount is required"],
    min: [0, "Amount cannot be negative"],
  },
  payment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Payment",
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled", "completed", "in-progress"],
    default: "pending",
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "refunded", "partially-paid"],
    default: "pending",
  },
  paymentId: String,
  groupSize: {
    type: Number,
    default: 1,
    min: [1, "Group size must be at least 1"],
  },
  specialRequests: {
    type: String,
    maxlength: [500, "Special requests cannot exceed 500 characters"],
  },
  cancellationReason: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

bookingSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

bookingSchema.index({ tourist: 1, createdAt: -1 });
bookingSchema.index({ guide: 1, status: 1 });
bookingSchema.index({ startDate: 1, endDate: 1 });

export default mongoose.models.Booking ||
  mongoose.model("Booking", bookingSchema);
