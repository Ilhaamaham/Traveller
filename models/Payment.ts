import { Schema, model, models, Types } from "mongoose";

const paymentSchema = new Schema({
  booking: {
    type: Schema.Types.ObjectId,
    ref: "Booking",
    required: [true, "Booking ID is required"],
  },
  merchantId: {
    type: String,
    required: [true, "Merchant ID is required"],
  },
  orderId: {
    type: String,
    required: [true, "Order ID is required"],
    unique: true,
  },
  paymentId: {
    type: String,
  },
  amount: {
    type: Number,
    required: [true, "Amount is required"],
    min: [0, "Amount cannot be negative"],
  },
  currency: {
    type: String,
    default: "LKR",
  },
  status: {
    type: String,
    enum: ["pending", "completed", "failed", "refunded"],
    default: "pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

paymentSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

paymentSchema.index({ booking: 1, orderId: 1 });

export default models.Payment || model("Payment", paymentSchema);
