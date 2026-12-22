
import { MongoClient } from "mongodb";

const DATABASE_NAME = process.env.DB_NAME || "caterpro";

let client;
let database;
let connectionPromise;

export async function connectDB() {
  if (database) return database;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!connectionPromise) {
    client = new MongoClient(process.env.MONGODB_URI);

    connectionPromise = client
      .connect()
      .then(() => {
        database = client.db(DATABASE_NAME);

        console.log("CaterPro MongoDB connected successfully");

        return database;
      })
      .catch((error) => {
        client = undefined;
        connectionPromise = undefined;
        throw error;
      });
  }

  return connectionPromise;
}

export function getDB() {
  if (!database) {
    throw new Error("Database is not connected");
  }

  return database;
}
