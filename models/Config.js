const mongoose = require('mongoose');

// Stores server-generated secrets (JWT signing key, admin key) so the
// person never has to invent or paste these themselves. Generated once,
// on first boot, and reused from the database on every future restart.
const configSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: String, required: true }
}, { versionKey: false });

module.exports = mongoose.model('Config', configSchema);
