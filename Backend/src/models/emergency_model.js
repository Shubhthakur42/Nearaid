// src/models/emergency_model.js
const mongoose = require("mongoose");

const EMERGENCY_TYPES = ["medical", "accident", "harassment", "lost_person", "other"];
const SEVERITY_LEVELS = ["low", "medium", "high", "critical"];
const STATUS_FLOW = ["open", "accepted", "responding", "resolved", "cancelled"];

const emergencySchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: EMERGENCY_TYPES,
      required: [true, "Emergency type is required"],
    },
    severity: {
      type: String,
      enum: SEVERITY_LEVELS,
      default: "medium",
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    status: {
      type: String,
      enum: STATUS_FLOW,
      default: "open",
    },
    source: {
      type: String,
      enum: ["report", "sos"],
      default: "report",
      index: true,
    },
    accuracy: {
      type: Number,
      min: 0,
      default: null,
    },
    responder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    acceptedAt: { type: Date, default: null },
    respondingAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
    locationUpdatedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

emergencySchema.index({ location: "2dsphere" });
emergencySchema.index(
  { requester: 1 },
  {
    unique: true,
    partialFilterExpression: {
      source: "sos",
      status: { $in: ["open", "accepted", "responding"] },
    },
  }
);

const Emergency = mongoose.model("Emergency", emergencySchema);

module.exports = Emergency;