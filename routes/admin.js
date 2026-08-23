const express = require('express');
const User = require('../models/User');
const Day = require('../models/Day');

const router = express.Router();

function requireAdminKey(req, res, next) {
  const configured = process.env.ADMIN_KEY;
  if (!configured) {
    return res.status(500).json({ error: 'ADMIN_KEY is not set yet — restart the server once so it can be generated.' });
  }
  const provided = req.headers['x-admin-key'];
  if (!provided || provided !== configured) {
    return res.status(401).json({ error: 'Invalid admin key' });
  }
  next();
}

router.use(requireAdminKey);

router.get('/stats', async (req, res) => {
  const users = await User.find({});
  const days = await Day.find({});

  const totalUsers = users.length;
  const totalDaysCreated = days.length;
  const totalWords = days.reduce((sum, d) => sum + (d.words ? d.words.length : 0), 0);

  // signups per day for the last 30 days
  const byDay = {};
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    byDay[key] = 0;
  }
  users.forEach(u => {
    if (!u.createdAt) return;
    const key = u.createdAt.slice(0, 10);
    if (key in byDay) byDay[key] += 1;
  });
  const signupsByDay = Object.entries(byDay).map(([date, count]) => ({ date, count }));

  // active users = users who have created at least one day
  const usersWithDays = new Set(days.map(d => d.userId));
  const activeUsers = usersWithDays.size;

  const recentUsers = users
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 12)
    .map(u => ({
      username: u.username,
      name: u.name || null,
      createdAt: u.createdAt,
      daysCreated: days.filter(d => d.userId === u.id).length
    }));

  res.json({
    totalUsers,
    activeUsers,
    totalDaysCreated,
    totalWords,
    signupsByDay,
    recentUsers
  });
});

module.exports = router;
