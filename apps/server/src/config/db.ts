import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async (): Promise<void> => {
    try {
        const conn = await mongoose.connect(env.MONGODB_URI);
        console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.error("[DB] MongoDB connection failed:", error);
        process.exit(1);
    }
};