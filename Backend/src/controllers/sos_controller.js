const asyncHandler = require("express-async-handler");
const { sosService } = require("../services");
const { ApiResponse } = require("../utils");

const activateSos = asyncHandler(async (req, res) => {
  const sos = await sosService.activate(req.user, req.body, req.ip);
  return res.status(201).json(new ApiResponse(201, sos, "SOS activated"));
});

const getActiveSos = asyncHandler(async (req, res) => {
  const result = await sosService.getActive(req.user._id);
  return res.status(200).json(new ApiResponse(200, result, result ? "Active SOS fetched" : "No active SOS"));
});

const getSosHistory = asyncHandler(async (req, res) => {
  const history = await sosService.getHistory(req.user._id, {
    skip: Number(req.query.skip) || 0,
    limit: Number(req.query.limit) || 20,
  });
  return res.status(200).json(new ApiResponse(200, history, "SOS history fetched"));
});

const cancelSos = asyncHandler(async (req, res) => {
  const sos = await sosService.cancel(req.user._id, req.params.id, req.ip);
  return res.status(200).json(new ApiResponse(200, sos, "SOS cancelled"));
});

const resolveSos = asyncHandler(async (req, res) => {
  const sos = await sosService.markSafe(req.user._id, req.params.id, req.ip);
  return res.status(200).json(new ApiResponse(200, sos, "Marked safe"));
});

const updateSosLocation = asyncHandler(async (req, res) => {
  const sos = await sosService.updateLocation(req.user._id, req.params.id, req.body, req.ip);
  return res.status(200).json(new ApiResponse(200, sos, "SOS location updated"));
});

const shareSosLocation = asyncHandler(async (req, res) => {
  const sos = await sosService.shareLocation(req.user, req.params.id, req.body, req.ip);
  return res.status(200).json(new ApiResponse(200, sos, "SOS location shared with verified contacts"));
});

module.exports = {
  activateSos,
  getActiveSos,
  getSosHistory,
  cancelSos,
  resolveSos,
  updateSosLocation,
  shareSosLocation,
};
