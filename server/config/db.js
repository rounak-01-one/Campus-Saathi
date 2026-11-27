const mongoose = require('mongoose');

/**
 * Serverless-friendly Mongoose Connection Manager
 * Caches connection across warm Vercel serverless function invocations
 * and disables command buffering to prevent 10,000ms timeout hangs.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// Disable buffering globally so queries fail fast with clear errors if DB is unreachable
mongoose.set('bufferCommands', false);

const connectDB = async () => {
  // If already connected and ready, return existing connection
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables. Please add MONGO_URI in your Vercel Project Settings.');
  }

  // Detect when localhost/127.0.0.1 is mistakenly used in cloud deployment
  if (
    (process.env.VERCEL || process.env.NODE_ENV === 'production') &&
    (mongoUri.includes('localhost') || mongoUri.includes('127.0.0.1'))
  ) {
    throw new Error(
      'Invalid MONGO_URI on Vercel: localhost (127.0.0.1:27017) only works on your local computer. ' +
      'On Vercel, you must configure a cloud database from MongoDB Atlas (mongodb+srv://<user>:<password>@cluster0.mongodb.net/campussaathi?retryWrites=true&w=majority).'
    );
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 6000, // Timeout after 6s rather than hanging indefinitely
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
    };

    cached.promise = mongoose.connect(mongoUri, opts).then((mongooseInstance) => {
      console.log(`✅ MongoDB Connected: ${mongooseInstance.connection.host}`);
      return mongooseInstance;
    }).catch((err) => {
      cached.promise = null; // Reset promise so next request can retry
      console.error(`❌ MongoDB Connection Error: ${err.message}`);
      throw err;
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
};

module.exports = connectDB;
