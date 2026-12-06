// src/validators/emergency_validator.js
const { body } = require("express-validator");

const createEmergencyValidator = [
  body("type")
    .isIn(["medical", "accident", "harassment", "lost_person", "other"])
    .withMessage("Invalid emergency type"),
  body("severity").optional().isIn(["low", "medium", "high", "critical"]).withMessage("Invalid severity"),
  body("description").optional().isLength({ max: 500 }).withMessage("Description too long"),
  body("coordinates").isArray({ min: 2, max: 2 }).withMessage("Coordinates must be [longitude, latitude]"),
  body("coordinates.*").isFloat().withMessage("Coordinates must be numbers"),
];

module.exports = { createEmergencyValidator };