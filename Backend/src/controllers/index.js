// src/controllers/index.js
const authController = require("./auth_controller");
const emergencyController = require("./emergency_controller");
const adminController = require("./admin_controller");
const emergencyContactController = require("./emergency_contact_controller");

module.exports = { authController, emergencyController, adminController, emergencyContactController };