import mongoose from "mongoose";

/**
 * Connects to a MongoDB database using Mongoose.
 * @returns {Promise<void>} A promise that resolves when the connection is successful.
 * @throws {Error} Throws an error if the connection fails.
 */

const MONGODB_URI = process.env.MONGODB_URI;

const connectToMongoDb = async () => {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not defined");
  }
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    throw error;
  }
};
export default connectToMongoDb;
