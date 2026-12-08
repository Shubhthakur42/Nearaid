// Backend/scripts/seed_users.js
// DEV ONLY: wipes users + emergencies and recreates test accounts.
require("dotenv").config();
const mongoose = require("mongoose");
const { User } = require("../src/models");

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to run the seed script in production.");
  process.exit(1);
}

(async () => {
  await mongoose.connect(`${process.env.MONGODB_URI}/${process.env.DB_NAME}`);

  await mongoose.connection.collection("emergencies").deleteMany({});
  await mongoose.connection.collection("users").deleteMany({});

  // User.create runs the pre("save") hook, so passwords get hashed properly
  await User.create([
    { name: "Admin One", email: "admin1@example.com", password: "password123", role: "admin" },
    { name: "Test User", email: "test@example.com", password: "password123" },
    {
      name: "Responder One",
      email: "responder1@example.com",
      password: "password123",
      responderStatus: "approved",
    },
    {
      name: "Applicant Two",
      email: "applicant@example.com",
      password: "password123",
      responderStatus: "pending",
      responderNote: "Final-year nursing student, first-aid certified.",
    },
  ]);

  console.log("Seeded 4 users (all passwords: password123)");
  process.exit(0);
})();
