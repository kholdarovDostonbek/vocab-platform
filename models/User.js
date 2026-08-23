const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  username: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  name: { type: String, default: null },
  createdAt: { type: String, required: true }
}, { versionKey: false });

module.exports = mongoose.model('User', userSchema);
