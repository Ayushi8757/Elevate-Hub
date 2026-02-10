// src/models/User.js
// src/models/User.js
const mongoose = require("mongoose");

const ProfileSchema = new mongoose.Schema(
  {
    profilePicture: { type: String, default: "" },
    college: { type: String, default: "" },
    tags: { type: [String], default: [] },
    about: { type: String, default: "" },
    location: { type: String, default: "" },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["student", "mentor", "admin"],
    default: "student",
  },
  bio: { type: String, default: "" },
  photo: { type: String, default: "" }, // legacy field (optional)
  profile: { type: ProfileSchema, default: () => ({}) },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("User", UserSchema);
