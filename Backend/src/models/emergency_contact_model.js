const mongoose = require("mongoose");

const emergencyContactSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true },
    relationship: { type: String, required: true, trim: true, maxlength: 50 },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: null,
    },
    verified: { type: Boolean, default: false },
    verifiedAt: { type: Date, default: null },
    isPrimary: { type: Boolean, default: false },
    otpHash: { type: String, default: null, select: false },
    otpExpiresAt: { type: Date, default: null, select: false },
    otpAttempts: { type: Number, default: 0, select: false },
    otpSentAt: { type: Date, default: null, select: false },
  },
  { timestamps: true }
);

emergencyContactSchema.index({ owner: 1, phone: 1 }, { unique: true });
emergencyContactSchema.index({ owner: 1, isPrimary: 1 });

module.exports = mongoose.model("EmergencyContact", emergencyContactSchema);
