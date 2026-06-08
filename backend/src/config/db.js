const mongoose = require('mongoose');

/**
 * Establish a connection to MongoDB Atlas using MONGODB_URI from .env.
 * Exits the process with code 1 on failure so the failure is loud and visible
 * (we never want a silently-broken DB connection in production).
 */
const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // 10s — fail fast on bad URI
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
