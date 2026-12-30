// src/middlewares/rate_limit_middleware.js
const rateLimit = require("express-rate-limit");
const { ApiError } = require("../utils");

// Route the rejection through the global error handler so it has the standard JSON shape
const rejectWith = (message) => (req, res, next) => next(new ApiError(429, message));

// Brute-force protection for login and registration
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rejectWith("Too many attempts. Please wait a few minutes and try again."),
});

// General protection for the whole API (generous enough for the polling the UI does)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rejectWith("Too many requests. Please slow down."),
});

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rejectWith("Too many OTP requests or attempts. Please wait before trying again."),
});

const sosActivationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user ? String(req.user._id) : req.ip),
  handler: rejectWith("Too many SOS activations. Please wait before trying again."),
});

const sosLocationLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 6,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user ? String(req.user._id) : req.ip),
  handler: rejectWith("Too many SOS location updates. Please wait before trying again."),
});

module.exports = {
  authLimiter,
  apiLimiter,
  otpLimiter,
  sosActivationLimiter,
  sosLocationLimiter,
};