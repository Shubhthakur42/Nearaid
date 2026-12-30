const { body } = require("express-validator");

const emergencyContactValidator = [
  body("fullName").trim().notEmpty().isLength({ max: 100 }).withMessage("Full name is required"),
  body("phone").trim().notEmpty().withMessage("Phone number is required"),
  body("relationship").trim().notEmpty().isLength({ max: 50 }).withMessage("Relationship is required"),
  body("email").optional({ nullable: true, checkFalsy: true }).isEmail().withMessage("Invalid email"),
  body("isPrimary").optional().isBoolean().withMessage("isPrimary must be boolean"),
];

const emergencyContactUpdateValidator = [
  body("fullName").optional().trim().notEmpty().isLength({ max: 100 }),
  body("phone").optional().trim().notEmpty(),
  body("relationship").optional().trim().notEmpty().isLength({ max: 50 }),
  body("email").optional({ nullable: true }).isEmail(),
  body("isPrimary").optional().isBoolean(),
];

const confirmContactCodeValidator = [
  body("code").matches(/^\d{6}$/).withMessage("Code must be 6 digits"),
];

module.exports = {
  emergencyContactValidator,
  emergencyContactUpdateValidator,
  confirmContactCodeValidator,
};
