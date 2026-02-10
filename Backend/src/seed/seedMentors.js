// src/seed/seedMentors.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/elevatehub";

const mentors = [
  {
    name: "Anish Kumar",
    username: "anish_k",
    email: "anish.mentor@example.com",
    password: "Mentor@123",
    role: "mentor",
    profile: {
      profilePicture: "",
      college: "IIT Delhi",
      tags: ["Java", "Fullstack", "Spring"],
      about: "Senior Java developer and mentor.",
      location: "Delhi, India",
    },
  },
  {
    name: "Priya Sharma",
    username: "priya_s",
    email: "priya.mentor@example.com",
    password: "Mentor@123",
    role: "mentor",
    profile: {
      profilePicture: "",
      college: "NIT Trichy",
      tags: ["Python", "ML", "Data Science"],
      about: "Data Scientist with 5 years experience.",
      location: "Bengaluru, India",
    },
  },
  {
    name: "Rohit Mehta",
    username: "rohit_m",
    email: "rohit.mentor@example.com",
    password: "Mentor@123",
    role: "mentor",
    profile: {
      profilePicture: "",
      college: "IIIT Hyderabad",
      tags: ["React", "Frontend", "UI/UX"],
      about: "Frontend architect, loves teaching.",
      location: "Hyderabad, India",
    },
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to DB");

    // create mentors only if none exist
    const existing = await User.find({ role: "mentor" });
    if (existing.length > 0) {
      console.log("Mentors already exist - aborting seed.");
      process.exit(0);
    }

    for (const m of mentors) {
      const hashed = await bcrypt.hash(m.password, 10);
      const user = new User({
        name: m.name,
        username: m.username,
        email: m.email,
        password: hashed,
        role: m.role,
        profile: m.profile,
      });
      await user.save();
      console.log("Created mentor:", m.username);
    }

    console.log("Seeding done");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
