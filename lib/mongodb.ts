declare global {
  // eslint-disable-next-line no-var
  var _mongoose: Promise<typeof mongoose> | undefined;
}
import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI;

if (MONGODB_URI) {
  const maskedUri = MONGODB_URI.replace(/:\/\/.*@/, '://<credentials>@');
  console.log(`[DB] Connecting to: ${maskedUri}`);
} else {
  console.log('[DB] MONGODB_URI not found in environment variables.');
}

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI environment variable is not set");
}

if (!global._mongoose) {
  global._mongoose = mongoose.connect(MONGODB_URI)
}

export const connectToDatabase = async () => {
  if (!global._mongoose) {
    global._mongoose = mongoose.connect(MONGODB_URI!)
  }
  const mongooseInstance = await global._mongoose
  const db = mongooseInstance.connection.db
  if (!db) {
    throw new Error('Database connection failed')
  }
  return { db }
}

const dbConnect = async () => {
  if (!global._mongoose) {
    global._mongoose = mongoose.connect(MONGODB_URI!)
  }
  return await global._mongoose
}

export default dbConnect
