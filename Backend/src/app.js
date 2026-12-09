// src/app.js
const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const { env } = require("./config");
const { errorMiddleware, notFound, apiLimiter } = require("./middlewares");
const routes = require("./routes");

const app = express();
const isProd = env.NODE_ENV === "production";

// Hosts like Render put a proxy in front of the app. Without this, every visitor
// looks like the same IP and rate limiting would punish everyone together.
app.set("trust proxy", env.TRUST_PROXY);

// Security headers. Images are allowed from https: so map tiles can load.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "img-src": ["'self'", "data:", "https:"],
      },
    },
  })
);

// In production the frontend is served from this same origin, so CORS is only
// needed for local development (frontend on :5173, API on :5000).
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use(morgan(isProd ? "combined" : "dev"));

// Health check for the host and uptime monitors (not rate limited, no auth)
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", uptime: Math.round(process.uptime()) });
});

// The whole API lives under one mount point, behind the general rate limiter
app.use("/api/v1", apiLimiter, routes);

const clientDist = path.resolve(__dirname, "../../Frontend/dist");

if (isProd && fs.existsSync(clientDist)) {
  // Single-server deployment: serve the built React app and fall back to
  // index.html for client-side routes
  app.use(express.static(clientDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(clientDist, "index.html"));
  });
} else {
  // API-only deployment (frontend hosted elsewhere) and local development
  app.get("/", (req, res) => {
    res.send("NearAid API is running");
  });
}

app.use(notFound);
app.use(errorMiddleware);

module.exports = app;
