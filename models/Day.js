const mongoose = require('mongoose');

const exampleSchema = new mongoose.Schema({
  tag: String,
  text: String
}, { _id: false });

const gapfillSchema = new mongoose.Schema({
  sentence: String,
  answer: String
}, { _id: false });

const wordSchema = new mongoose.Schema({
  id: { type: String, required: true },
  en: String,
  ipa: String,
  pos: String,
  uz: String,
  def: String,
  ielts1: exampleSchema,
  ielts2: exampleSchema,
  gapfill: gapfillSchema
}, { _id: false });

const daySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, index: true },
  dayNumber: { type: Number, required: true },
  title: { type: String, required: true },
  words: [wordSchema],
  createdAt: { type: String, required: true }
}, { versionKey: false });

daySchema.index({ userId: 1, dayNumber: 1 });

module.exports = mongoose.model('Day', daySchema);
