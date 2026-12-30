const express = require("express");
const router = express.Router();

const {
  activateSos,
  getActiveSos,
  getSosHistory,
  cancelSos,
  resolveSos,
  updateSosLocation,
  shareSosLocation,
} = require("../controllers/sos_controller");
const {
  verifyJWT,
  authorizeRoles,
  validate,
  sosActivationLimiter,
  sosLocationLimiter,
} = require("../middlewares");
const { activateSosValidator, sosLocationValidator } = require("../validators");

router.use(verifyJWT, authorizeRoles("user"));

router.post("/activate", sosActivationLimiter, activateSosValidator, validate, activateSos);
router.get("/active", getActiveSos);
router.get("/history", getSosHistory);
router.patch("/:id/cancel", cancelSos);
router.patch("/:id/resolve", resolveSos);
router.patch("/:id/location", sosLocationLimiter, sosLocationValidator, validate, updateSosLocation);
router.patch("/:id/share-location", sosLocationLimiter, sosLocationValidator, validate, shareSosLocation);

module.exports = router;
