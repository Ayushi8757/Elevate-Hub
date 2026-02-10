// Backend/src/routes/student.js
const express = require("express");
const Booking = require("../models/Booking");
const auth = require("../middleware/auth");

const router = express.Router();

/**
 * GET /student/sessions?type=upcoming|past|all
 * (mounted at app.use('/student', studentRoutes))
 */
router.get("/sessions", auth, async (req, res) => {
  try {
    const studentId = req.user._id;
    const type = (req.query.type || "upcoming").toLowerCase();
    const now = new Date();

    const q = { student: studentId };
    if (type === "upcoming") q.sessionDate = { $gte: now };
    else if (type === "past") q.sessionDate = { $lt: now };

    const sessions = await Booking.find(q)
      .populate("mentor", "name username profile")
      .sort({ sessionDate: 1 });

    return res.json(sessions);
  } catch (err) {
    console.error("GET /student/sessions error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /student/bookings
 * convenience endpoint to fetch all bookings for student
 */
router.get("/bookings", auth, async (req, res) => {
  try {
    const sessions = await Booking.find({ student: req.user._id })
      .populate("mentor", "name username profile")
      .sort({ sessionDate: 1 });
    return res.json(sessions);
  } catch (err) {
    console.error("GET /student/bookings error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
