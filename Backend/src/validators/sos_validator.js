const { body } = require("express-validator");

const activateSosValidator = [
  body("coordinates").isArray({ min: 2, max: 2 }).withMessage("Coordinates must be [longitude, latitude]"),
  body("coordinates.*").isFloat().withMessage("Coordinates must be numbers"),
  body("accuracy").optional().isFloat({ min: 0 }).withMessage("Accuracy must be a non-negative number"),
];

const sosLocationValidator = [
  body("coordinates").isArray({ min: 2, max: 2 }).withMessage("Coordinates must be [longitude, latitude]"),
  body("coordinates.*").isFloat().withMessage("Coordinates must be numbers"),
  body("accuracy").optional().isFloat({ min: 0 }).withMessage("Accuracy must be a non-negative number"),
];

module.exports = { activateSosValidator, sosLocationValidator };
