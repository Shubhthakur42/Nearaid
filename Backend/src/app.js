// src/app.js
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const { errorMiddleware, notFound } = require("./middlewares");
const routes = require("./routes");

const app = express();

// core middleware
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use(morgan("dev"));

// health check
app.get("/", (req, res) => {
  res.send("NearAid API is running");
});

// single mount point for the entire API
app.use("/api/v1", routes);

// 404 handler — must come after all routes
app.use(notFound);

// global error handler — must be LAST
app.use(errorMiddleware);

module.exports = app;