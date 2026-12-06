// src/routes/responder_routes.js
const express = require("express");
const router = express.Router();

const { applyToBeResponder } = require("../controllers/responder_controller");
const { verifyJWT, authorizeRoles, validate } = require("../middlewares");
const { responderApplicationValidator } = require("../validators");

router.post(
  "/apply",
  verifyJWT,
  authorizeRoles("user"),
  responderApplicationValidator,
  validate,
  applyToBeResponder
);

module.exports = router;