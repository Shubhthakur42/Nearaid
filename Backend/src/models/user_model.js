// src/models/user_model.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { env } = require("../config");

const ROLES = ["user", "admin"];
const RESPONDER_STATUS = ["none", "pending", "approved", "rejected"];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false, // never return password field by default in queries
    },
    role: {
      type: String,
      enum: ROLES,
      default: "user",
    },
    responderStatus: {
      type: String,
      enum: RESPONDER_STATUS,
      default: "none",
    },
    responderNote: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    phone: {
      type: String,
      trim: true,
    },
    isActive: {
    type: Boolean,
    default: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        enum: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: undefined,
      },
    },
    refreshToken: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

// Geospatial index — needed later for "find nearby responders"
userSchema.index({ location: "2dsphere" });

// Hash password before saving, only if it was modified
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Instance method: compare plain password with hashed password
userSchema.methods.isPasswordCorrect = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Instance method: generate short-lived access token
userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    env.ACCESS_TOKEN_SECRET,
    { expiresIn: env.ACCESS_TOKEN_EXPIRY || "15m" }
  );
};

// Instance method: generate long-lived refresh token
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { id: this._id },
    env.REFRESH_TOKEN_SECRET,
    { expiresIn: env.REFRESH_TOKEN_EXPIRY || "7d" }
  );
};

const User = mongoose.model("User", userSchema);

module.exports = User;