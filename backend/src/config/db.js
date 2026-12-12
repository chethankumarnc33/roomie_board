const mongoose = require('mongoose');

let listenersRegistered = false;

/**
 * Registers Mongoose connection lifecycle listeners once per process.
 */
const registerConnectionListeners = () => {
  if (listenersRegistered) {
    return;
  }

  mongoose.connection.on('error', (error) => {
    console.error(`MongoDB error: ${error.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });

  listenersRegistered = true;
};

/**
 * Connects to MongoDB using Mongoose and returns the active connection,
 * or null if MONGO_URI is missing or the database is unreachable.
 */
const connectDB = async (uri = process.env.MONGO_URI) => {
  if (!uri) {
    console.warn('MONGO_URI is not defined in .env. Skipping MongoDB connection.');
    return null;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    registerConnectionListeners();
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn.connection;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    return null;
  }
};

/**
 * Closes the active Mongoose connection cleanly.
 */
const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

module.exports = {
  connectDB,
  disconnectDB,
};
