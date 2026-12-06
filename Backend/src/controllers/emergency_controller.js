// src/controllers/emergency_controller.js
const asyncHandler = require("express-async-handler");
const { emergencyService } = require("../services");
const { ApiResponse } = require("../utils");

const createRequest = asyncHandler(async (req, res) => {
  const { type, severity, description, coordinates } = req.body;

  const emergency = await emergencyService.createRequest(req.user.id, {
    type,
    severity,
    description,
    coordinates,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, emergency, "Emergency request created"));
});

const getById = asyncHandler(async (req, res) => {
  const emergency = await emergencyService.getById(req.params.id, req.user);

  return res
    .status(200)
    .json(new ApiResponse(200, emergency, "Emergency request fetched"));
});

const getMyRequests = asyncHandler(async (req, res) => {
  const { skip, limit } = req.query;
  const requests = await emergencyService.getMyRequests(req.user.id, {
    skip: Number(skip) || 0,
    limit: Number(limit) || 20,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, requests, "Your emergency requests fetched"));
});

const getMyResponses = asyncHandler(async (req, res) => {
  const { skip, limit } = req.query;
  const responses = await emergencyService.getMyResponses(req.user.id, {
    skip: Number(skip) || 0,
    limit: Number(limit) || 20,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, responses, "Your responses fetched"));
});

const getNearbyOpenRequests = asyncHandler(async (req, res) => {
  const { lng, lat, maxDistance } = req.query;

  if (!lng || !lat) {
    return res
      .status(400)
      .json(new ApiResponse(400, null, "lng and lat query params are required"));
  }

  const requests = await emergencyService.getNearbyOpenRequests(
    [Number(lng), Number(lat)],
    maxDistance ? Number(maxDistance) : undefined,
    req.user.id
  );

  return res
    .status(200)
    .json(new ApiResponse(200, requests, "Nearby open requests fetched"));
});

const acceptRequest = asyncHandler(async (req, res) => {
  const emergency = await emergencyService.acceptRequest(req.params.id, req.user);

  return res
    .status(200)
    .json(new ApiResponse(200, emergency, "Emergency request accepted"));
});

const markResponding = asyncHandler(async (req, res) => {
  const emergency = await emergencyService.markResponding(req.params.id, req.user.id);

  return res
    .status(200)
    .json(new ApiResponse(200, emergency, "Marked as responding"));
});

const markResolved = asyncHandler(async (req, res) => {
  const emergency = await emergencyService.markResolved(req.params.id, req.user.id);

  return res
    .status(200)
    .json(new ApiResponse(200, emergency, "Emergency request resolved"));
});

const cancelRequest = asyncHandler(async (req, res) => {
  const emergency = await emergencyService.cancelRequest(req.params.id, req.user.id);

  return res
    .status(200)
    .json(new ApiResponse(200, emergency, "Emergency request cancelled"));
});

module.exports = {
  createRequest,
  getById,
  getMyRequests,
  getMyResponses,
  getNearbyOpenRequests,
  acceptRequest,
  markResponding,
  markResolved,
  cancelRequest,
};