// src/routes/auth_routes.js
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
} = require("../controllers/auth_controller");

const { verifyJWT, validate, authLimiter } = require("../middlewares");
const { registerValidator, loginValidator } = require("../validators");

// ---- Public routes (rate limited against brute force) ----
router.post("/register", authLimiter, registerValidator, validate, registerUser);
router.post("/login", authLimiter, loginValidator, validate, loginUser);
router.post("/refresh-token", refreshAccessToken);

// ---- Protected routes ----
router.post("/logout", verifyJWT, logoutUser);
router.get("/me", verifyJWT, getCurrentUser);

module.exports = router;