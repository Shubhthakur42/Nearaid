// src/routes/auth_routes.js
const express = require("express");
const router = express.Router();
const { registerValidator, loginValidator } = require("../validators");
const { verifyJWT, validate } = require("../middlewares");

const {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
} = require("../controllers/auth_controller");


router.post("/register", registerValidator, validate, registerUser);
router.post("/login", loginValidator, validate, loginUser);

// ---- Public routes ----
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh-token", refreshAccessToken);

// ---- Protected routes (require valid access token) ----
router.post("/logout", verifyJWT, logoutUser);
router.get("/me", verifyJWT, getCurrentUser);

module.exports = router;