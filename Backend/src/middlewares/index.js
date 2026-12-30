// src/middlewares/index.js
const errorMiddleware = require("./error_middleware");
const notFound = require("./notFound_middleware");
const { verifyJWT, authorizeRoles, requireApprovedResponder } = require("./auth_middleware");
const validate = require("./validate_middleware");
const {
  authLimiter,
  apiLimiter,
  otpLimiter,
  sosActivationLimiter,
  sosLocationLimiter,
} = require("./rate_limit_middleware");

module.exports = {
  errorMiddleware,
  notFound,
  verifyJWT,
  authorizeRoles,
  requireApprovedResponder,
  validate,
  authLimiter,
  apiLimiter,
  otpLimiter,
  sosActivationLimiter,
  sosLocationLimiter,
};