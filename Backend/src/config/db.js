// src/config/db.js
const mongoose = require("mongoose");
const env = require("./env");

const connectDB = async () => {
  try {
    // dbName is passed as an option, so both a local URI and an Atlas
    // "mongodb+srv://...?retryWrites=true" string work exactly as copied.
    const connectionInstance = await mongoose.connect(env.MONGODB_URI, {
      dbName: env.DB_NAME,
    });
    console.log(
      `✅ MongoDB connected: ${connectionInstance.connection.host}/${connectionInstance.connection.name}`
    );
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;