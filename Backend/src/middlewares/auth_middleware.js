// src/middlewares/auth_middleware.js
const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const { env } = require("../config");
const { userRepository } = require("../repositories");
const { ApiError } = require("../utils");

const verifyJWT = asyncHandler(async (req, res, next) => {
      const token =
    req.header("Authorization")?.replace("Bearer ", "") ||
    req.cookies?.accessToken;

  if (!token) {
    throw new ApiError(401, "Unauthorized request — no token provided");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET);
  } catch (err) {
    throw new ApiError(401, "Invalid or expired access token");
  }

  const user = await userRepository.findById(decoded.id);
  if (!user) {
    throw new ApiError(401, "User no longer exists");
  }

  req.user = user;
  next();
});

// Role-based access control, used after verifyJWT
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized request");
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, "You do not have permission to perform this action");
    }
    next();
  };
};

// Only users whose responder application an admin has approved
const requireApprovedResponder = (req, res, next) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized request");
  }
  if (req.user.responderStatus !== "approved") {
    throw new ApiError(403, "Only approved responders can perform this action");
  }
  next();
};

module.exports = { verifyJWT, authorizeRoles, requireApprovedResponder };