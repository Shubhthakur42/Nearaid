// src/repositories/index.js
const CrudRepository = require("./crud_repository");
const userRepository = require("./user_repository");
const emergencyRepository = require("./emergency_repository");
const emergencyContactRepository = require("./emergency_contact_repository");
const auditLogRepository = require("./audit_log_repository");
const smsNotificationRepository = require("./sms_notification_repository");

module.exports = {
  CrudRepository,
  userRepository,
  emergencyRepository,
  emergencyContactRepository,
  auditLogRepository,
  smsNotificationRepository,
};