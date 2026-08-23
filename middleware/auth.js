const jwt = require('jsonwebtoken');

// Read dynamically (not cached at module load) because the real secret is
// fetched from MongoDB during connectDB() — which runs after this file is
// first required, but before any request is handled.
function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev-secret-change-me';
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required (no token found)' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    req.userId = payload.userId;
    req.username = payload.username;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = { requireAuth, getJwtSecret };
