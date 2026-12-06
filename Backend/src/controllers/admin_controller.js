// src/controllers/admin_controller.js
const asyncHandler = require("express-async-handler");
const { adminService } = require("../services");
const { ApiResponse } = require("../utils");

const getAllUsers = asyncHandler(async (req, res) => {
  const { role, responderStatus, skip, limit } = req.query;

  const users = await adminService.getAllUsers({
    role,
    responderStatus,
    skip: Number(skip) || 0,
    limit: Number(limit) || 20,
  });

  return res.status(200).json(new ApiResponse(200, users, "Users fetched"));
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await adminService.getUserById(req.params.id);

  return res.status(200).json(new ApiResponse(200, user, "User fetched"));
});

const reviewResponder = asyncHandler(async (req, res) => {
  const user = await adminService.reviewResponder(req.params.id, req.body.status);

  return res
    .status(200)
    .json(new ApiResponse(200, user, `Responder application ${req.body.status}`));
});

const setUserActiveStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;

  const user = await adminService.setUserActiveStatus(req.params.id, isActive, req.user.id);

  return res
    .status(200)
    .json(new ApiResponse(200, user, isActive ? "User activated" : "User deactivated"));
});

const getAllEmergencies = asyncHandler(async (req, res) => {
  const { status, skip, limit } = req.query;

  const emergencies = await adminService.getAllEmergencies({
    status,
    skip: Number(skip) || 0,
    limit: Number(limit) || 20,
  });

  return res.status(200).json(new ApiResponse(200, emergencies, "Emergencies fetched"));
});

const getPlatformStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getPlatformStats();

  return res.status(200).json(new ApiResponse(200, stats, "Platform stats fetched"));
});

module.exports = {
  getAllUsers,
  getUserById,
  reviewResponder,
  setUserActiveStatus,
  getAllEmergencies,
  getPlatformStats,
};