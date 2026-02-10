// src/routes/profile.js
const express = require('express');
const multer = require('multer');
const auth = require('../middleware/auth');
const User = require("../models/User");


const path = require('path');
const fs = require('fs');

const router = express.Router();

const uploadDir = 'uploads/profile';
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${req.user.id}-${Date.now()}${ext}`);
  }
});
const upload = multer({ storage });

// update profile fields
router.put('/update', auth, async (req, res) => {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// update profile photo
router.patch('/update-photo', auth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const user = await User.findById(req.user._id);
    // optional: remove old photo file
    if (user.photo) {
      try { fs.unlinkSync(user.photo); } catch (e) {}
    }
    user.photo = req.file.path;
    await user.save();
    res.json({ photo: user.photo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
