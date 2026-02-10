// src/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./utils/db");

// route imports
const authRoutes = require("./routes/auth");
const mentorRoutes = require("./routes/mentor");
const profileRoutes = require("./routes/profile");
const bookingRoutes = require("./routes/booking");
const paymentRoutes = require("./routes/payment");
const matchRoutes = require("./routes/match");
const studentRoutes = require("./routes/student");
const mentorBookingRoutes = require("./routes/mentorBooking");

const app = express();

// connect db
connectDB();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// static for uploaded images
app.use("/uploads", express.static("uploads"));

// ROUTES - register all routes BEFORE starting the server
app.use("/auth", authRoutes);
app.use("/mentor", mentorRoutes);
app.use("/profile", profileRoutes);
app.use("/", bookingRoutes); // book-session, etc.
app.use("/payment", paymentRoutes);
app.use("/", matchRoutes); // match endpoints
app.use("/student", studentRoutes);
app.use("/", mentorBookingRoutes); // mentor booking endpoints (GET /mentor/bookings, PATCH /mentor/bookings/:id/handle)
app.use("/mentor", mentorBookingRoutes);
// fallback route
app.get("/", (req, res) => {
  res.send("Elevate Hub Backend running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
