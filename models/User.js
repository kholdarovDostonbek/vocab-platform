const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  username: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  name: { type: String, default: null },
  streak: { type: Number, default: 0 },
  lastPracticeDate: { type: String, default: null }, // 'YYYY-MM-DD'
  createdAt: { type: String, required: true }
}, { versionKey: false });

module.exports = mongoose.model('User', userSchema);
