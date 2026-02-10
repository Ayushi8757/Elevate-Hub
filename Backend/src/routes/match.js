// src/routes/match.js
const express = require("express");
const mongoose = require("mongoose");
const auth = require("../middleware/auth");
const Match = require("../models/Match");
const User = require("../models/User");
const Booking = require("../models/Booking"); // Booking model

const router = express.Router();

/**
 * Helper: find mentor by id or username.
 */
async function findMentorByIdOrUsername(identifier) {
  if (!identifier) return null;
  // if it's a valid ObjectId, try findById
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    const byId = await User.findById(identifier);
    if (byId) return byId;
  }
  // otherwise try as username
  return await User.findOne({ username: identifier });
}

/**
 * POST /mentor/:mentorIdentifier/match
 * mentorIdentifier can be ObjectId or username (makes frontend forgiving)
 * body: { message? }
 */
router.post("/mentor/:mentorIdentifier/match", auth, async (req, res) => {
  try {
    console.log(
      "POST /mentor/:mentorIdentifier/match called by",
      req.user?._id,
      "body:",
      req.body
    );
    const mentorIdentifier = req.params.mentorIdentifier;
    const { message } = req.body;

    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    if (req.user.role === "mentor") {
      return res
        .status(403)
        .json({ message: "Mentors cannot request matches" });
    }

    const mentor = await findMentorByIdOrUsername(mentorIdentifier);
    if (!mentor || mentor.role !== "mentor") {
      return res.status(400).json({ message: "Invalid mentor identifier" });
    }

    // Prevent duplicate pending requests
    const existing = await Match.findOne({
      student: req.user._id,
      mentor: mentor._id,
      status: "requested",
    });

    if (existing) {
      return res.status(400).json({
        message: "You already have a pending request with this mentor",
      });
    }

    const match = new Match({
      student: req.user._id,
      mentor: mentor._id,
      message: message || "",
      status: "requested",
    });

    await match.save();
    console.log(
      "Match created:",
      match._id,
      "student:",
      req.user._id,
      "mentor:",
      mentor._id
    );
    return res.json({ message: "Match requested", match });
  } catch (err) {
    console.error("Create match error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /match/my  - student
 */
router.get("/match/my", auth, async (req, res) => {
  try {
    const matches = await Match.find({ student: req.user._id })
      .populate("mentor", "name username profile")
      .sort({ createdAt: -1 });
    return res.json(matches);
  } catch (err) {
    console.error("GET /match/my error", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /match/requests - mentor (pending requests)
 */
router.get("/match/requests", auth, async (req, res) => {
  try {
    if (req.user.role !== "mentor") {
      return res
        .status(403)
        .json({ message: "Only mentors can view requests" });
    }

    const matches = await Match.find({
      mentor: req.user._id,
      status: "requested",
    })
      .populate("student", "name username email profile")
      .sort({ createdAt: -1 });

    return res.json(matches);
  } catch (err) {
    console.error("GET /match/requests error", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * PATCH /match/:matchId/handle  - mentor accept/reject
 * body: { action: 'accept' | 'reject' | 'cancel', sessionDate?: ISOString }
 *
 * When action === 'accept' a sessionDate is REQUIRED.
 * On accept this handler will:
 *   - create a Booking for the student
 *   - update the Match status to 'accepted' and attach booking id (if Match model supports it)
 *   - return both match and booking in response
 */
router.patch("/match/:matchId/handle", auth, async (req, res) => {
  // debug log (helpful during development)
  console.log(
    "DEBUG PATCH /match/:matchId/handle -> params:",
    req.params,
    "body:",
    req.body,
    "user:",
    req.user ? { id: req.user._id, role: req.user.role } : null
  );

  try {
    const { matchId } = req.params;
    const { action, sessionDate } = req.body;

    if (!mongoose.Types.ObjectId.isValid(matchId))
      return res.status(400).json({ message: "Bad match id" });

    // populate student & mentor so we have their ids / data
    const match = await Match.findById(matchId).populate("student mentor");
    if (!match) return res.status(404).json({ message: "Match not found" });

    // only the assigned mentor can handle
    if (match.mentor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (!["accept", "reject", "cancel"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    if (action === "accept") {
      // require sessionDate
      if (!sessionDate) {
        return res
          .status(400)
          .json({ message: "sessionDate is required to accept" });
      }
      const sd = new Date(sessionDate);
      if (isNaN(sd.getTime())) {
        return res.status(400).json({ message: "Invalid sessionDate" });
      }

      // create booking
      const booking = new Booking({
        student: match.student._id,
        mentor: match.mentor._id,
        notes: match.message || "",
        amount: 0, // change if you want mentor to set amount
        paymentStatus: "pending",
        status: "accepted",
        sessionDate: sd,
        createdAt: new Date(),
      });

      await booking.save();

      // update match: accepted + link booking if you want
      match.status = "accepted";
      match.handledAt = new Date();

      // If you want to keep reference, ensure Match model has `booking` field (ObjectId)
      try {
        match.booking = booking._id;
      } catch (e) {
        // if the Match schema doesn't have booking field, ignore
      }

      await match.save();

      // optional: notify student (email or push)
      console.log(
        "Match accepted:",
        match._id,
        "Booking created:",
        booking._id
      );

      return res.json({
        message: "Match accepted and booking created",
        match,
        booking,
      });
    } else {
      // reject or cancel
      match.status = action === "reject" ? "rejected" : "cancelled";
      match.handledAt = new Date();
      await match.save();
      return res.json({ message: `Match ${match.status}`, match });
    }
  } catch (err) {
    console.error("Handle match error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
