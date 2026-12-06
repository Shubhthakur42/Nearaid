// Backend/scripts/check_users.js
require("dotenv").config();
const mongoose = require("mongoose");

(async () => {
  await mongoose.connect(`${process.env.MONGODB_URI}/${process.env.DB_NAME}`);
  console.log("Connected to DB:", mongoose.connection.name);

  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log("Collections:", collections.map((c) => c.name));

  const users = await mongoose.connection.collection("users").find({}).toArray();
  console.log("Total users:", users.length);
  users.forEach((u) =>
    console.log(`${u.email} | role: ${u.role} | responderStatus: ${u.responderStatus} | isVerified: ${u.isVerified}`)
  );
  process.exit(0);
})();