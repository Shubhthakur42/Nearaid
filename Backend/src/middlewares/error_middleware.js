// src/middlewares/error_middleware.js
const { ApiError } = require("../utils");
const { env } = require("../config");

const errorMiddleware = (err, req, res, next) => {
  let error = err;

  // If it's not already an ApiError, normalize it into one
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal Server Error";
    error = new ApiError(statusCode, message, error.errors || [], err.stack);
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors,
    // only leak stack trace in development
    ...(env.NODE_ENV === "development" && { stack: error.stack }),
  };

  return res.status(error.statusCode).json(response);
};

module.exports = errorMiddleware;