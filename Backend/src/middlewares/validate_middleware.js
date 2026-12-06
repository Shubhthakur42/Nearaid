// src/middlewares/validate_middleware.js
const { validationResult } = require("express-validator");
const { ApiError } = require("../utils");

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    throw new ApiError(400, "Validation failed", formatted);
  }
  next();
};

module.exports = validate;