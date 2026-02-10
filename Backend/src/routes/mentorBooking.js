// Backend/src/routes/mentorBooking.js
const express = require("express");
const auth = require("../middleware/auth");
const Booking = require("../models/Booking");

const router = express.Router();

/**
 * Helper middleware: ensure user is mentor
 */
function ensureMentor(req, res, next) {
  if (!req.user || req.user.role !== "mentor") {
    return res.status(403).json({ message: "Only mentors allowed" });
  }
  next();
}

/**
 * GET /mentor/bookings
 * Query params:
 *   - status (optional) e.g. ?status=booked or ?status=accepted or ?status=all
 *   - type (optional) e.g. ?type=upcoming|past|all  (filters by sessionDate relative to now)
 *   - limit, skip (optional pagination)
 *
 * Defaults:
 *   - if no status and no type provided => returns status=accepted
 */
router.get("/mentor/bookings", auth, ensureMentor, async (req, res) => {
  try {
    const { status, type, limit = 100, skip = 0 } = req.query;
    const q = { mentor: req.user._id };

    // status handling
    if (status && status !== "all") q.status = status;

    // sessionDate handling
    if (type && type !== "all") {
      const now = new Date();
      if (type === "upcoming") q.sessionDate = { $gte: now };
      else if (type === "past") q.sessionDate = { $lt: now };
    } else if (!status && !type) {
      // default behaviour: show accepted sessions (mentor schedule)
      q.status = "accepted";
    }

    const bookings = await Booking.find(q)
      .populate("student", "name username email profile")
      .sort({ sessionDate: 1 })
      .skip(Number(skip))
      .limit(Math.min(1000, Number(limit)));

    return res.json(bookings);
  } catch (err) {
    console.error("GET /mentor/bookings error", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /mentor/bookings/:id
 * Get single booking by id (mentor-only)
 */
router.get("/mentor/bookings/:id", auth, ensureMentor, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate(
      "student",
      "name username email profile"
    );
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    return res.json(booking);
  } catch (err) {
    console.error("GET /mentor/bookings/:id error", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /mentor/schedule
 * Returns `{ upcoming: [...], past: [...] }` for the mentor to render schedule easily.
 * Optional query param days (how far future to include upcoming) - currently not used, but available for expansion.
 */
router.get("/mentor/schedule", auth, ensureMentor, async (req, res) => {
  try {
    const now = new Date();
    const upcoming = await Booking.find({
      mentor: req.user._id,
      status: "accepted",
      sessionDate: { $gte: now },
    })
      .populate("student", "name username email profile")
      .sort({ sessionDate: 1 });

    const past = await Booking.find({
      mentor: req.user._id,
      status: "accepted",
      sessionDate: { $lt: now },
    })
      .populate("student", "name username email profile")
      .sort({ sessionDate: -1 });

    return res.json({ upcoming, past });
  } catch (err) {
    console.error("GET /mentor/schedule error", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * PATCH /mentor/bookings/:id/handle
 * Body: { action: 'accept'|'reject', sessionDate?: string (ISO) }
 */
router.patch(
  "/mentor/bookings/:id/handle",
  auth,
  ensureMentor,
  async (req, res) => {
    try {
      const bookingId = req.params.id;
      const { action, sessionDate } = req.body;

      const booking = await Booking.findById(bookingId);
      if (!booking)
        return res.status(404).json({ message: "Booking not found" });

      if (booking.mentor.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ message: "Not authorized to handle this booking" });
      }

      if (!["accept", "reject"].includes(action)) {
        return res.status(400).json({ message: "Invalid action" });
      }

      if (action === "accept") {
        if (!sessionDate)
          return res
            .status(400)
            .json({ message: "sessionDate is required when accepting" });
        const ds = new Date(sessionDate);
        if (isNaN(ds.getTime()))
          return res.status(400).json({ message: "Invalid sessionDate" });

        booking.status = "accepted";
        booking.sessionDate = ds;
        booking.handledAt = new Date();
      } else {
        booking.status = "rejected";
        booking.handledAt = new Date();
      }

      await booking.save();

      return res.json({ message: `Booking ${booking.status}`, booking });
    } catch (err) {
      console.error("PATCH /mentor/bookings/:id/handle error", err);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = router;
