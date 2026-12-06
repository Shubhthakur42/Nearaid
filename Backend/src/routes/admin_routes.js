// src/routes/admin_routes.js
const express = require("express");
const router = express.Router();

const {
  getAllUsers, getUserById, reviewResponder,
  setUserActiveStatus, getAllEmergencies, getPlatformStats,
} = require("../controllers/admin_controller");

const { verifyJWT, authorizeRoles, validate } = require("../middlewares");
const { reviewResponderValidator } = require("../validators");

router.use(verifyJWT, authorizeRoles("admin"));

router.get("/stats", getPlatformStats);
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.patch("/users/:id/responder", reviewResponderValidator, validate, reviewResponder);
router.patch("/users/:id/status", setUserActiveStatus);
router.get("/emergencies", getAllEmergencies);

module.exports = router;