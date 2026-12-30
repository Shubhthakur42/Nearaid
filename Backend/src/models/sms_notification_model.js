const mongoose = require("mongoose");

const smsNotificationSchema = new mongoose.Schema(
  {
    sos: { type: mongoose.Schema.Types.ObjectId, ref: "Emergency", required: true, index: true },
    contact: { type: mongoose.Schema.Types.ObjectId, ref: "EmergencyContact", required: true },
    kind: { type: String, enum: ["activation", "ended", "location_update"], required: true },
    status: {
      type: String,
      enum: ["queued", "sent_to_provider", "delivered", "failed", "skipped"],
      default: "queued",
    },
    provider: { type: String, trim: true, required: true },
    providerMessageId: { type: String, trim: true, default: null },
    error: { type: String, trim: true, maxlength: 500, default: null },
  },
  { timestamps: true }
);

smsNotificationSchema.index({ sos: 1, contact: 1, kind: 1 }, { unique: true });

module.exports = mongoose.model("SmsNotification", smsNotificationSchema);
