// src/routes/mentor.js
const express = require('express');
const User = require("../models/User");


const router = express.Router();

// Get all mentors
router.get('/', async (req, res) => {
  try {
    const mentors = await User.find({ role: 'mentor' }).select('-password');
    res.json(mentors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get mentor by username
router.get('/:username', async (req, res) => {
  try {
    const { username } = req.params;
    const mentor = await User.findOne({ username, role: 'mentor' }).select('-password');
    if (!mentor) return res.status(404).json({ message: 'Mentor not found' });
    res.json(mentor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
