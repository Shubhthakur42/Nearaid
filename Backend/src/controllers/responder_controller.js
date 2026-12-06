// src/controllers/responder_controller.js
const asyncHandler = require("express-async-handler");
const { responderService } = require("../services");
const { ApiResponse } = require("../utils");

const applyToBeResponder = asyncHandler(async (req, res) => {
  const user = await responderService.apply(req.user.id, req.body.note);

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Application submitted"));
});

module.exports = { applyToBeResponder };