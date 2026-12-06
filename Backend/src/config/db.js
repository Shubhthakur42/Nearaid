// src/config/db.js
// npm install mongoose downloads and adds the Mongoose library to your Node.js project.
const mongoose = require("mongoose");  // Imports the mongoose npm package into the file.
const env = require("./env");

const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${env.MONGODB_URI}/${env.DB_NAME}`
    );
    console.log(
      `✅ MongoDB connected: ${connectionInstance.connection.host}/${connectionInstance.connection.name}`
    );
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1); // exit process with failure
  }
};

module.exports = connectDB;