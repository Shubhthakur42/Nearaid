const express = require("express");
const router = express.Router();

const {
  listContacts,
  createContact,
  updateContact,
  deleteContact,
  markPrimary,
  sendCode,
  confirmCode,
} = require("../controllers/emergency_contact_controller");
const { verifyJWT, validate, otpLimiter } = require("../middlewares");
const {
  emergencyContactValidator,
  emergencyContactUpdateValidator,
  confirmContactCodeValidator,
} = require("../validators");

router.use(verifyJWT);

router.get("/", listContacts);
router.post("/", emergencyContactValidator, validate, createContact);
router.patch("/:id", emergencyContactUpdateValidator, validate, updateContact);
router.delete("/:id", deleteContact);
router.patch("/:id/primary", markPrimary);
router.post("/:id/send-code", otpLimiter, sendCode);
router.post("/:id/confirm-code", otpLimiter, confirmContactCodeValidator, validate, confirmCode);

module.exports = router;
