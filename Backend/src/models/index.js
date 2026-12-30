// src/models/index.js
const User = require("./user_model");
const Emergency = require("./emergency_model");
const EmergencyContact = require("./emergency_contact_model");
const AuditLog = require("./audit_log_model");
const SmsNotification = require("./sms_notification_model");

module.exports = { User, Emergency, EmergencyContact, AuditLog, SmsNotification };