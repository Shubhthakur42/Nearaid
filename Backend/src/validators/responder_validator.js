// src/validators/responder_validator.js
const { body } = require("express-validator");

const responderApplicationValidator = [
  body("note")
    .trim()
    .isLength({ min: 10, max: 300 })
    .withMessage("Please describe your background in 10 to 300 characters"),
];

const reviewResponderValidator = [
  body("status").isIn(["approved", "rejected"]).withMessage("Status must be approved or rejected"),
];

module.exports = { responderApplicationValidator, reviewResponderValidator };