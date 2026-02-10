// src/models/Booking.js
const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  sessionDate: { type: Date, required: true },
  // include 'accepted' so server-created bookings from matches are valid
  status: {
    type: String,
    enum: ["booked", "accepted", "completed", "cancelled"],
    default: "booked",
  },
  createdAt: { type: Date, default: Date.now },
  notes: String,
  amount: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "failed"],
    default: "pending",
  },
  paymentOrderId: String,
});

module.exports = mongoose.model("Booking", BookingSchema);
