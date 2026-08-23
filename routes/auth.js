const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');
const { getJwtSecret, requireAuth } = require('../middleware/auth');

const router = express.Router();

const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,32}$/;

function makeToken(user) {
  return jwt.sign({ userId: user.id, username: user.username }, getJwtSecret(), { expiresIn: '30d' });
}

function normalizeUsername(raw) {
  return String(raw || '').trim().toLowerCase();
}

// Register: create the account immediately (no email/SMS verification step)
// and log the user straight in. If they don't have a display name yet, the
// frontend is told to ask for one next — same as before.
router.post('/register', async (req, res) => {
  const { username, password } = req.body || {};
  const uname = normalizeUsername(username);

  if (!uname || !password) {
    return res.status(400).json({ error: 'Enter a username and a password' });
  }
  if (!USERNAME_RE.test(uname)) {
    return res.status(400).json({ error: 'Username must be 3-32 characters (letters, numbers, . _ -)' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = await User.findOne({ username: uname });
  if (existing) {
    return res.status(409).json({ error: 'This username is already taken — try signing in instead' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();

  const user = await User.create({
    id: uuidv4(),
    username: uname,
    passwordHash,
    name: null,
    createdAt: now
  });

  const token = makeToken(user);
  res.json({ token, username: user.username, needsName: !user.name });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  const uname = normalizeUsername(username);
  if (!uname || !password) {
    return res.status(400).json({ error: 'Enter your username and password' });
  }

  const user = await User.findOne({ username: uname });
  if (!user) return res.status(401).json({ error: 'Incorrect username or password' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Incorrect username or password' });

  const token = makeToken(user);
  res.json({ token, username: user.username, needsName: !user.name });
});

// (first login only) — save the display name.
router.post('/name', requireAuth, async (req, res) => {
  const { name } = req.body || {};
  const trimmed = String(name || '').trim();
  if (!trimmed) return res.status(400).json({ error: 'Enter your name' });
  if (trimmed.length > 40) return res.status(400).json({ error: 'Name is too long' });

  await User.updateOne({ id: req.userId }, { $set: { name: trimmed } });
  res.json({ name: trimmed });
});

module.exports = router;
