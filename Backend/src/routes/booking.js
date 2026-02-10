// src/routes/booking.js
const express = require("express");
const auth = require("../middleware/auth");
const Booking = require("../models/Booking");
const User = require("../models/User");

const router = express.Router();

/**
 * POST /book-session
 * Body: { mentorId, notes, amount }
 * Creates a booking request by student
 */
router.post("/book-session", auth, async (req, res) => {
  try {
    const { mentorId, notes, amount } = req.body;
    if (!mentorId)
      return res.status(400).json({ message: "mentorId required" });

    // ensure mentor exists
    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== "mentor")
      return res.status(400).json({ message: "Invalid mentor" });

    const booking = new Booking({
      student: req.user._id,
      mentor: mentorId,
      notes: notes || "",
      amount: amount || 0,
      status: "booked",
      paymentStatus: "pending",
    });

    await booking.save();
    res.json({ message: "Booking requested", booking });
  } catch (err) {
    console.error("POST /book-session", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /bookings/my  (student)
 */
router.get("/bookings/my", auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ student: req.user._id })
      .populate("mentor", "name username profile")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /bookings/mentor (mentor's incoming requests)
 * Optional query ?status=booked|accepted|...
 */
router.get("/bookings/mentor", auth, async (req, res) => {
  try {
    if (req.user.role !== "mentor")
      return res.status(403).json({ message: "Only mentors allowed" });
    const status = req.query.status || "booked";
    const query = { mentor: req.user._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate("student", "name username profile")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PATCH /bookings/:id/start  (student starts session)
 * Backend checks start window and sets status=in-progress and startedAt
 */
const START_WINDOW_MIN_BEFORE = 10;
const START_WINDOW_MIN_AFTER = 30;

router.patch("/bookings/:id/start", auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // only the student can start
    if (booking.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (!booking.sessionDate) {
      return res.status(400).json({ message: "Session date not set" });
    }

    const now = new Date();
    const s = new Date(booking.sessionDate);
    const startWindow = new Date(s.getTime() - START_WINDOW_MIN_BEFORE * 60000);
    const endWindow = new Date(s.getTime() + START_WINDOW_MIN_AFTER * 60000);

    if (now < startWindow)
      return res.status(400).json({ message: "Too early to start" });
    if (now > endWindow)
      return res.status(400).json({ message: "Start window passed" });

    booking.status = "in-progress";
    booking.startedAt = now;
    await booking.save();

    res.json({ message: "Session started", booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
