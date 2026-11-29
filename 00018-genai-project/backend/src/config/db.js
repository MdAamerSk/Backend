import mongoose from "mongoose";
import { config } from "./env.js";

/**
 * Connects to the configured MongoDB database.
 * @returns {Promise<typeof mongoose>}
 * @throws {mongoose.Error} When MongoDB cannot be reached.
 */
export async function connectDatabase() {
  return mongoose.connect(config.mongodbUri);
}
