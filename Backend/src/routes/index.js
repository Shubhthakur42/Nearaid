// src/routes/index.js
const express = require("express");
const authRoutes = require("./auth_routes");
const emergencyRoutes = require("./emergency_routes");
const adminRoutes = require("./admin_routes");
const responderRoutes = require("./responder_routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/emergency", emergencyRoutes);
// router.use("/responder", responderRoutes);   // added later
router.use("/admin", adminRoutes);

router.use("/responder", responderRoutes);

module.exports = router;