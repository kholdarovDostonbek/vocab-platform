const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Day = require('../models/Day');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { generateWordExercises, evaluateDescription } = require('../lib/ai');

const router = express.Router();
router.use(requireAuth);

function todayKey() {
  return new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'
}

// Updates the user's daily streak. Call once per practiced result.
async function bumpStreak(userId) {
  const user = await User.findOne({ id: userId });
  if (!user) return;
  const today = todayKey();
  if (user.lastPracticeDate === today) return; // already counted today

  let nextStreak = 1;
  if (user.lastPracticeDate) {
    const prev = new Date(user.lastPracticeDate);
    const diffDays = Math.round((new Date(today) - prev) / 86400000);
    if (diffDays === 1) nextStreak = user.streak + 1;
  }
  user.streak = nextStreak;
  user.lastPracticeDate = today;
  await user.save();
}

function dayProgress(day) {
  const total = day.words.length;
  let learned = 0, needReview = 0, attempts = 0, correct = 0;
  day.words.forEach(w => {
    const s = w.stats || {};
    attempts += s.attempts || 0;
    correct += s.correct || 0;
    if ((s.correct || 0) > 0) learned++;
    if (s.lastResult === 'wrong') needReview++;
  });
  return { total, learned, needReview, attempts, correct };
}

// List of all the user's days (summary) + overall progress
router.get('/', async (req, res) => {
  const [days, user] = await Promise.all([
    Day.find({ userId: req.userId }).sort({ dayNumber: 1 }),
    User.findOne({ id: req.userId })
  ]);

  let totalWords = 0, totalLearned = 0, totalAttempts = 0, totalCorrect = 0;
  const daysSummary = days.map(d => {
    const p = dayProgress(d);
    totalWords += p.total;
    totalLearned += p.learned;
    totalAttempts += p.attempts;
    totalCorrect += p.correct;
    return {
      id: d.id,
      dayNumber: d.dayNumber,
      title: d.title,
      wordCount: p.total,
      learnedCount: p.learned,
      needReviewCount: p.needReview,
      createdAt: d.createdAt
    };
  });

  const retentionRate = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  res.json({
    days: daysSummary,
    nextDayNumber: days.length + 1,
    overall: {
      streak: user ? user.streak : 0,
      totalWords,
      totalLearned,
      retentionRate
    }
  });
});

// Words across all days whose most recent attempt was wrong — "Today's Review"
router.get('/review/queue', async (req, res) => {
  const days = await Day.find({ userId: req.userId }).sort({ dayNumber: 1 });
  const queue = [];
  days.forEach(d => {
    d.words.forEach(w => {
      if (w.stats && w.stats.lastResult === 'wrong') {
        queue.push({ dayNumber: d.dayNumber, dayTitle: d.title, word: w });
      }
    });
  });
  res.json({ queue });
});

// Full data for a single day (with exercises)
router.get('/:dayNumber', async (req, res) => {
  const dayNumber = parseInt(req.params.dayNumber, 10);
  const day = await Day.findOne({ userId: req.userId, dayNumber });
  if (!day) return res.status(404).json({ error: 'This day was not found' });
  res.json(day);
});

// Add a new day: takes a list of words, generates exercises via AI
router.post('/', async (req, res) => {
  const { words } = req.body || {};

  if (!Array.isArray(words) || words.length === 0) {
    return res.status(400).json({ error: 'Enter at least one word' });
  }
  if (words.length > 40) {
    return res.status(400).json({ error: "You can't add more than 40 words at once" });
  }

  const cleanWords = words.map(w => String(w).trim()).filter(Boolean);
  if (cleanWords.length === 0) {
    return res.status(400).json({ error: 'Enter at least one valid word' });
  }

  const existingCount = await Day.countDocuments({ userId: req.userId });
  const dayNumber = existingCount + 1;

  try {
    const generatedWords = await generateWordExercises(cleanWords);
    const wordsWithIds = generatedWords.map(w => ({ id: uuidv4(), ...w }));

    const day = await Day.create({
      id: uuidv4(),
      userId: req.userId,
      dayNumber,
      title: `Day ${dayNumber}`,
      words: wordsWithIds,
      createdAt: new Date().toISOString()
    });

    res.json(day);
  } catch (err) {
    console.error('AI generation error:', err.message);
    res.status(502).json({ error: `Error generating exercises via AI: ${err.message}` });
  }
});

// Rename a day
router.patch('/:dayNumber', async (req, res) => {
  const dayNumber = parseInt(req.params.dayNumber, 10);
  const { title } = req.body || {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Day title cannot be empty" });
  }

  const day = await Day.findOneAndUpdate(
    { userId: req.userId, dayNumber },
    { $set: { title: title.trim() } },
    { new: true }
  );
  if (!day) return res.status(404).json({ error: 'This day was not found' });
  res.json(day);
});

// Add more words to an existing day (generated via AI, appended to the list)
router.post('/:dayNumber/words', async (req, res) => {
  const dayNumber = parseInt(req.params.dayNumber, 10);
  const { words } = req.body || {};

  if (!Array.isArray(words) || words.length === 0) {
    return res.status(400).json({ error: "Enter at least one word" });
  }
  const cleanWords = words.map(w => String(w).trim()).filter(Boolean);
  if (cleanWords.length === 0) {
    return res.status(400).json({ error: "Enter at least one valid word" });
  }

  const day = await Day.findOne({ userId: req.userId, dayNumber });
  if (!day) return res.status(404).json({ error: 'This day was not found' });

  try {
    const generatedWords = await generateWordExercises(cleanWords);
    const wordsWithIds = generatedWords.map(w => ({ id: uuidv4(), ...w }));
    day.words.push(...wordsWithIds);
    await day.save();
    res.json(day);
  } catch (err) {
    console.error('AI generation error:', err.message);
    res.status(502).json({ error: `Error generating exercises via AI: ${err.message}` });
  }
});

// Record one practice attempt for a word (any of the 4 stages calls this)
router.post('/:dayNumber/words/:wordId/result', async (req, res) => {
  const dayNumber = parseInt(req.params.dayNumber, 10);
  const { wordId } = req.params;
  const { correct } = req.body || {};

  const day = await Day.findOne({ userId: req.userId, dayNumber });
  if (!day) return res.status(404).json({ error: 'This day was not found' });

  const word = day.words.find(w => w.id === wordId);
  if (!word) return res.status(404).json({ error: 'This word was not found' });

  if (!word.stats) word.stats = {};
  word.stats.attempts = (word.stats.attempts || 0) + 1;
  if (correct) word.stats.correct = (word.stats.correct || 0) + 1;
  word.stats.lastResult = correct ? 'correct' : 'wrong';
  word.stats.lastPracticedAt = new Date().toISOString();

  await day.save();
  await bumpStreak(req.userId);
  res.json({ success: true, stats: word.stats });
});

// Manually edit a single word
router.put('/:dayNumber/words/:wordId', async (req, res) => {
  const dayNumber = parseInt(req.params.dayNumber, 10);
  const { wordId } = req.params;
  const updates = req.body || {};

  const day = await Day.findOne({ userId: req.userId, dayNumber });
  if (!day) return res.status(404).json({ error: 'This day was not found' });

  const word = day.words.find(w => w.id === wordId);
  if (!word) return res.status(404).json({ error: "This word was not found" });

  const allowedFields = ['en', 'ipa', 'pos', 'uz', 'def', 'ielts1', 'ielts2', 'gapfill'];
  for (const key of allowedFields) {
    if (updates[key] !== undefined) word[key] = updates[key];
  }
  // gapfill.answer must always match the 'en' field
  if (word.gapfill) word.gapfill.answer = word.en;

  await day.save();
  res.json(word);
});

// Delete a single word
router.delete('/:dayNumber/words/:wordId', async (req, res) => {
  const dayNumber = parseInt(req.params.dayNumber, 10);
  const { wordId } = req.params;

  const day = await Day.findOne({ userId: req.userId, dayNumber });
  if (!day) return res.status(404).json({ error: 'This day was not found' });

  const before = day.words.length;
  day.words = day.words.filter(w => w.id !== wordId);
  if (day.words.length === before) {
    return res.status(404).json({ error: "This word was not found" });
  }
  await day.save();
  res.json({ success: true, words: day.words });
});

// For stage 3: AI scores the user's definition
router.post('/evaluate', async (req, res) => {
  const { word, correctDef, userAnswer } = req.body || {};
  if (!word || !correctDef || !userAnswer) {
    return res.status(400).json({ error: 'word, correctDef, and userAnswer fields are required' });
  }

  try {
    const result = await evaluateDescription(word, correctDef, userAnswer);
    res.json(result);
  } catch (err) {
    console.error('AI evaluation error:', err.message);
    res.status(502).json({ error: `Error during AI evaluation: ${err.message}` });
  }
});

module.exports = router;
