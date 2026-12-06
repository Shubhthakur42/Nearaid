// src/routes/emergency_routes.js
const express = require("express");
const router = express.Router();

const {
  createRequest, getById, getMyRequests, getMyResponses,
  getNearbyOpenRequests, acceptRequest, markResponding, markResolved, cancelRequest,
} = require("../controllers/emergency_controller");

const { verifyJWT, authorizeRoles, requireApprovedResponder, validate } = require("../middlewares");
const { createEmergencyValidator } = require("../validators");

router.use(verifyJWT);

// Any normal (non-admin) user can ask for help
router.post("/", authorizeRoles("user"), createEmergencyValidator, validate, createRequest);
router.get("/my-requests", authorizeRoles("user"), getMyRequests);
router.patch("/:id/cancel", authorizeRoles("user"), cancelRequest);

// Only approved responders can find and claim requests
router.get("/nearby", requireApprovedResponder, getNearbyOpenRequests);
router.patch("/:id/accept", requireApprovedResponder, acceptRequest);

// Ownership (checked in the service) governs these, so a responder revoked
// mid-response can still finish what they already accepted
router.get("/my-responses", authorizeRoles("user"), getMyResponses);
router.patch("/:id/responding", authorizeRoles("user"), markResponding);
router.patch("/:id/resolve", authorizeRoles("user"), markResolved);

// Specific paths above, dynamic :id last
router.get("/:id", getById);

module.exports = router;