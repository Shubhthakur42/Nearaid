// src/routes/index.js
const express = require("express");
const authRoutes = require("./auth_routes");
const emergencyRoutes = require("./emergency_routes");
const adminRoutes = require("./admin_routes");
const responderRoutes = require("./responder_routes");
const emergencyContactRoutes = require("./emergency_contact_routes");
const sosRoutes = require("./sos_routes");
const { env } = require("../config");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/emergency", emergencyRoutes);
// router.use("/responder", responderRoutes);   // added later
router.use("/admin", adminRoutes);

router.use("/responder", responderRoutes);

if (env.SOS_ENABLED) {
  router.use("/contacts", emergencyContactRoutes);
  router.use("/sos", sosRoutes);
}

module.exports = router;