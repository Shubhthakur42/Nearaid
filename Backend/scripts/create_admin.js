// Backend/scripts/create_admin.js
// Creates (or promotes) an admin. Credentials come from environment variables only.
require("dotenv").config();
const mongoose = require("mongoose");
const { User } = require("../src/models");

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

(async () => {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters).");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME });
  console.log("Connected to database:", mongoose.connection.name);

  const email = ADMIN_EMAIL.toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    await User.updateOne({ email }, { $set: { role: "admin" } });
    console.log("Existing user promoted to admin.");
  } else {
    // The model's pre-save hook hashes the password
    await User.create({ name: ADMIN_NAME || "Admin", email, password: ADMIN_PASSWORD, role: "admin" });
    console.log("Admin created.");
  }
  process.exit(0);
})();