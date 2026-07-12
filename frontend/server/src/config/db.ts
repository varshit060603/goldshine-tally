import mongoose from "mongoose";

export async function connectDB(uri: string, dbName?: string) {
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    dbName: dbName || undefined,
    serverSelectionTimeoutMS: 10_000,
  });
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
