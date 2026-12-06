// Backend/scripts/migrate_roles.js
require("dotenv").config();
const mongoose = require("mongoose");

(async () => {
  await mongoose.connect(`${process.env.MONGODB_URI}/${process.env.DB_NAME}`);
  const users = mongoose.connection.collection("users");

  // verified responders -> normal user, approved responder
  const approved = await users.updateMany(
    { role: "responder", isVerified: true },
    { $set: { role: "user", responderStatus: "approved" }, $unset: { isVerified: "" } }
  );

  // unverified responders -> normal user, application pending
  const pending = await users.updateMany(
    { role: "responder", isVerified: { $ne: true } },
    { $set: { role: "user", responderStatus: "pending" }, $unset: { isVerified: "" } }
  );

  // requesters -> normal user
  const requesters = await users.updateMany(
    { role: "requester" },
    { $set: { role: "user", responderStatus: "none" }, $unset: { isVerified: "" } }
  );

  // admins: just clean up the old field
  const admins = await users.updateMany(
    { role: "admin" },
    { $set: { responderStatus: "none" }, $unset: { isVerified: "" } }
  );

  console.log({
    approved: approved.modifiedCount,
    pending: pending.modifiedCount,
    requesters: requesters.modifiedCount,
    admins: admins.modifiedCount,
  });
  process.exit(0);
})();