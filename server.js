require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB } = require('./db');

const authRoutes = require('./routes/auth');
const daysRoutes = require('./routes/days');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/days', daysRoutes);
app.use('/api/admin', adminRoutes);

// Frontend static files
app.use(express.static(path.join(__dirname, 'public')));

// Any other GET request returns index.html (SPA)
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'No such API endpoint' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error('✗ Could not connect to the database:', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`✓ Server running: http://localhost:${PORT}`);
    if (!process.env.ANTHROPIC_API_KEY) {
      console.warn('⚠ ANTHROPIC_API_KEY is not set — AI generation will not work until you add it.');
    }
    console.log(`ℹ Admin panel key (save this if you'll use /admin.html): ${process.env.ADMIN_KEY}`);
  });
}

start();
