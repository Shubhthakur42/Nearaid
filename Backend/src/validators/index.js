const { registerValidator, loginValidator } = require("./auth_validator");
const { createEmergencyValidator } = require("./emergency_validator");
const { responderApplicationValidator, reviewResponderValidator } = require("./responder_validator");
const {
  emergencyContactValidator,
  emergencyContactUpdateValidator,
  confirmContactCodeValidator,
} = require("./emergency_contact_validator");
const { activateSosValidator, sosLocationValidator } = require("./sos_validator");

module.exports = {
  registerValidator,
  loginValidator,
  createEmergencyValidator,
  responderApplicationValidator,
  reviewResponderValidator,
  emergencyContactValidator,
  emergencyContactUpdateValidator,
  confirmContactCodeValidator,
  activateSosValidator,
  sosLocationValidator,
};