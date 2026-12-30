const asyncHandler = require("express-async-handler");
const { emergencyContactService } = require("../services");
const { ApiResponse } = require("../utils");

const listContacts = asyncHandler(async (req, res) => {
  const contacts = await emergencyContactService.list(req.user._id);
  return res.status(200).json(new ApiResponse(200, contacts, "Emergency contacts fetched"));
});

const createContact = asyncHandler(async (req, res) => {
  const contact = await emergencyContactService.create(req.user, req.body, req.ip);
  return res.status(201).json(new ApiResponse(201, contact, "Emergency contact created"));
});

const updateContact = asyncHandler(async (req, res) => {
  const contact = await emergencyContactService.update(req.user, req.params.id, req.body, req.ip);
  return res.status(200).json(new ApiResponse(200, contact, "Emergency contact updated"));
});

const deleteContact = asyncHandler(async (req, res) => {
  await emergencyContactService.remove(req.user, req.params.id, req.ip);
  return res.status(200).json(new ApiResponse(200, {}, "Emergency contact deleted"));
});

const markPrimary = asyncHandler(async (req, res) => {
  const contact = await emergencyContactService.markPrimary(req.user, req.params.id, req.ip);
  return res.status(200).json(new ApiResponse(200, contact, "Primary emergency contact updated"));
});

const sendCode = asyncHandler(async (req, res) => {
  const result = await emergencyContactService.sendCode(req.user, req.params.id, req.ip);
  return res.status(200).json(new ApiResponse(200, result, "Verification code requested"));
});

const confirmCode = asyncHandler(async (req, res) => {
  const contact = await emergencyContactService.confirmCode(
    req.user,
    req.params.id,
    req.body.code,
    req.ip
  );
  return res.status(200).json(new ApiResponse(200, contact, "Emergency contact verified"));
});

module.exports = {
  listContacts,
  createContact,
  updateContact,
  deleteContact,
  markPrimary,
  sendCode,
  confirmCode,
};
