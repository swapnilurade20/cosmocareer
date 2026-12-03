import mongoose from "mongoose";

type Cache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: Cache | undefined;
}

const cache =
  global.mongooseCache ??
  (global.mongooseCache = { conn: null, promise: null });

/**
 * Reuse one connection per Node.js process. If Atlas temporarily rejects a
 * connection (for example, before the Hostinger IP is allowlisted), clear the
 * rejected promise so later requests can retry instead of failing forever.
 */
export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000
      })
      .then((connection) => {
        cache.conn = connection;
        return connection;
      })
      .catch((error: unknown) => {
        cache.conn = null;
        cache.promise = null;
        throw error;
      });
  }

  return cache.promise;
}
