const mongoose = require('mongoose');
const crypto = require('crypto');
const Config = require('./models/Config');

/**
 * Reads a secret from Config in the database, generating and storing a
 * random one the first time this ever runs — so nobody has to invent,
 * type, or paste a JWT signing key or admin key by hand. An explicit
 * environment variable, if present, always takes priority (useful if
 * someone *wants* to pin a specific value).
 */
async function getOrCreateSecret(key, envFallback) {
  if (envFallback && process.env[envFallback]) {
    return process.env[envFallback];
  }
  let doc = await Config.findOne({ key });
  if (doc) return doc.value;

  const value = crypto.randomBytes(32).toString('hex');
  doc = await Config.create({ key, value });
  return doc.value;
}

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not set. Add a free MongoDB Atlas connection string as an environment variable — see README.md.'
    );
  }

  await mongoose.connect(uri);
  console.log('✓ Connected to MongoDB');

  const jwtSecret = await getOrCreateSecret('jwtSecret', 'JWT_SECRET');
  const adminKey = await getOrCreateSecret('adminKey', 'ADMIN_KEY');

  // Made available to the rest of the app without needing a .env entry.
  process.env.JWT_SECRET = jwtSecret;
  process.env.ADMIN_KEY = adminKey;

  return { jwtSecret, adminKey };
}

module.exports = { connectDB };
