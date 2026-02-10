// src/models/Match.js
const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String },          // optional message from student
  status: { type: String, enum: ['requested','accepted','rejected','cancelled'], default: 'requested' },
  createdAt: { type: Date, default: Date.now },
  handledAt: { type: Date }
});

module.exports = mongoose.model('Match', MatchSchema);
