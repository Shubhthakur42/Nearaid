// src/config/env.js
// The ONLY file in the project allowed to read process.env directly.
require("dotenv").config();

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || 5000,
  MONGODB_URI: process.env.MONGODB_URI,
  DB_NAME: process.env.DB_NAME || "nearaid",
  CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:5173",
  // Number of proxies in front of the app (Render + Vercel = 2). Used for correct client IPs.
  TRUST_PROXY: Number(process.env.TRUST_PROXY ?? 1),
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  ACCESS_TOKEN_EXPIRY: process.env.ACCESS_TOKEN_EXPIRY || "15m",
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
  REFRESH_TOKEN_EXPIRY: process.env.REFRESH_TOKEN_EXPIRY || "7d",
  SOS_ENABLED: process.env.SOS_ENABLED === "true",
  SMS_PROVIDER: process.env.SMS_PROVIDER || "console",
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
  TWILIO_FROM_NUMBER: process.env.TWILIO_FROM_NUMBER,
  PHONE_DEFAULT_REGION: process.env.PHONE_DEFAULT_REGION || "IN",
  OTP_TTL_SECONDS: Number(process.env.OTP_TTL_SECONDS || 300),
  OTP_SEND_COOLDOWN_SECONDS: Number(process.env.OTP_SEND_COOLDOWN_SECONDS || 60),
  OTP_MAX_ATTEMPTS: Number(process.env.OTP_MAX_ATTEMPTS || 5),
  SOS_LOCATION_UPDATE_INTERVAL_SECONDS: Number(process.env.SOS_LOCATION_UPDATE_INTERVAL_SECONDS || 10),
};
console.log("MongoDB URI length:", env.MONGODB_URI.length);
console.log("MongoDB URI starts correctly:", env.MONGODB_URI.startsWith("mongodb+srv://"));
// Fail fast if something critical is missing
const requiredVars = ["MONGODB_URI", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET"];
requiredVars.forEach((key) => {
  if (!env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});

// In production, refuse to start with weak or placeholder secrets
if (env.NODE_ENV === "production") {
  const weak = (secret) => secret.length < 32 || secret.startsWith("replace_me");

  if (weak(env.ACCESS_TOKEN_SECRET) || weak(env.REFRESH_TOKEN_SECRET)) {
    throw new Error("In production, token secrets must be random strings of at least 32 characters");
  }
  if (env.ACCESS_TOKEN_SECRET === env.REFRESH_TOKEN_SECRET) {
    throw new Error("ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be different values");
  }
}

module.exports = env;