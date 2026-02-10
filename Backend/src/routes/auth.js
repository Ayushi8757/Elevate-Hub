// src/routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// signup (supports mentor profile fields)
router.post("/signup", async (req, res) => {
  try {
    const { name, username, email, password, role, profile } = req.body;
    if (!email || !password || !name || !username)
      return res.status(400).json({ message: "Missing fields" });

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing)
      return res
        .status(400)
        .json({ message: "User already exists (email or username)" });

    const hashed = await bcrypt.hash(password, 10);

    // build user object
    const userObj = {
      name,
      username,
      email,
      password: hashed,
      role: role || "student",
    };

    // if profile provided and role is mentor, attach safe subset
    if (userObj.role === "mentor" && profile && typeof profile === "object") {
      // only allow expected keys
      const allowed = {};
      if (profile.profilePicture)
        allowed.profilePicture = profile.profilePicture;
      if (profile.college) allowed.college = profile.college;
      if (Array.isArray(profile.tags)) allowed.tags = profile.tags;
      if (profile.about) allowed.about = profile.about;
      if (profile.location) allowed.location = profile.location;
      userObj.profile = allowed;
    }

    const user = new User(userObj);
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        profile: user.profile,
      },
      message: "Signup successful",
    });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

// signin route — unchanged (keeps working with email + password)
router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Missing credentials" });

    const user = await User.findOne({ $or: [{ email }, { username: email }] });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        profile: user.profile,
      },
      message: "Login successful",
    });
  } catch (err) {
    console.error("Signin error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
