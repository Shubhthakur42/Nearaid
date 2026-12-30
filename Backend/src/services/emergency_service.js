// src/services/emergency_service.js
const { emergencyRepository } = require("../repositories");
const { ApiError } = require("../utils");

// Round to 2 decimal places (about 1 km). Anyone who is not yet involved in a
// request only ever sees this approximate point, never the exact one.
const coarsenLocation = (location) => ({
  type: "Point",
  coordinates: location.coordinates.map((c) => Math.round(c * 100) / 100),
});

class EmergencyService {
  async createRequest(requesterId, { type, severity, description, coordinates }) {
    if (!coordinates || coordinates.length !== 2) {
      throw new ApiError(400, "Valid location coordinates are required");
    }

    return emergencyRepository.create({
      requester: requesterId,
      type,
      severity,
      description,
      location: { type: "Point", coordinates },
      status: "open",
    });
  }

  async getById(id, viewer) {
    const emergency = await emergencyRepository.findByIdPopulated(id);
    if (!emergency) {
      throw new ApiError(404, "Emergency request not found");
    }

    const viewerId = String(viewer._id);
    const isAdmin = viewer.role === "admin";
    const isRequester = String(emergency.requester?._id) === viewerId;
    const isAssignedResponder = String(emergency.responder?._id) === viewerId;
    const isApprovedResponderViewingOpen =
      viewer.responderStatus === "approved" && emergency.status === "open";

    if (!isAdmin && !isRequester && !isAssignedResponder && !isApprovedResponderViewingOpen) {
      throw new ApiError(403, "You do not have access to this emergency request");
    }

    const result = emergency.toObject();

    // An approved responder previewing a still-open request gets an approximate
    // location and no contact details. Exact details unlock once they accept it.
    if (!isAdmin && !isRequester && !isAssignedResponder) {
      result.location = coarsenLocation(result.location);
      result.requester = result.requester
        ? { _id: result.requester._id, name: result.requester.name }
        : null;
    }

    return result;
  }

  async getMyRequests(requesterId, options) {
    return emergencyRepository.findByRequester(requesterId, options);
  }

  async getMyResponses(responderId, options) {
    return emergencyRepository.findByResponder(responderId, options);
  }

  async getNearbyOpenRequests(coordinates, maxDistanceMeters, userId) {
    if (!coordinates || coordinates.length !== 2) {
      throw new ApiError(400, "Valid coordinates are required");
    }

    const requests = await emergencyRepository.findOpenNearby(
      coordinates,
      maxDistanceMeters,
      userId
    );

    // Matching uses the exact point inside the database; responders only receive the approximate one
    return requests.map((request) => {
      const obj = request.toObject();
      obj.location = coarsenLocation(obj.location);
      return obj;
    }).sort((a, b) =>
      (b.source === "sos" ? 1 : 0) - (a.source === "sos" ? 1 : 0)
    );
  }

  // An approved responder claims an open request
  async acceptRequest(emergencyId, responder) {
    if (responder.responderStatus !== "approved") {
      throw new ApiError(403, "Only approved responders can accept emergency requests");
    }

    const existing = await emergencyRepository.findById(emergencyId);
    if (!existing) {
      throw new ApiError(404, "Emergency request not found");
    }
    if (String(existing.requester) === String(responder._id)) {
      throw new ApiError(403, "You cannot accept your own emergency request");
    }

    // One atomic operation: only succeeds if status is STILL "open"
    const updated = await emergencyRepository.updateStatusIfCurrentlyIs(emergencyId, "open", {
      status: "accepted",
      responder: responder._id,
      acceptedAt: new Date(),
    });

    if (!updated) {
      throw new ApiError(409, "This request has already been accepted by another responder");
    }
    return updated;
  }

  // Assigned responder marks they are on the way
  async markResponding(emergencyId, responderId) {
    const emergency = await this._getOwnedByResponder(emergencyId, responderId);

    if (emergency.status !== "accepted") {
      throw new ApiError(400, `Cannot mark responding from status "${emergency.status}"`);
    }

    return emergencyRepository.updateById(emergencyId, {
      status: "responding",
      respondingAt: new Date(),
    });
  }

  // Assigned responder marks it resolved
  async markResolved(emergencyId, responderId) {
    const emergency = await this._getOwnedByResponder(emergencyId, responderId);

    if (!["accepted", "responding"].includes(emergency.status)) {
      throw new ApiError(400, `Cannot resolve from status "${emergency.status}"`);
    }

    return emergencyRepository.updateById(emergencyId, {
      status: "resolved",
      resolvedAt: new Date(),
    });
  }

  // Requester cancels their own request, only while still open
  async cancelRequest(emergencyId, requesterId) {
    const emergency = await emergencyRepository.findById(emergencyId);
    if (!emergency) {
      throw new ApiError(404, "Emergency request not found");
    }
    if (String(emergency.requester) !== String(requesterId)) {
      throw new ApiError(403, "You can only cancel your own emergency requests");
    }
    if (emergency.source === "sos") {
      if (!["open", "accepted", "responding"].includes(emergency.status)) {
        throw new ApiError(400, "Only active SOS requests can be cancelled");
      }
      return emergencyRepository.updateById(emergencyId, {
        status: "cancelled",
        cancelledAt: new Date(),
      });
    }
    if (emergency.status !== "open") {
      throw new ApiError(400, "Only open requests can be cancelled");
    }

    return emergencyRepository.updateById(emergencyId, { status: "cancelled" });
  }

  async _getOwnedByResponder(emergencyId, responderId) {
    const emergency = await emergencyRepository.findById(emergencyId);
    if (!emergency) {
      throw new ApiError(404, "Emergency request not found");
    }
    if (!emergency.responder || String(emergency.responder) !== String(responderId)) {
      throw new ApiError(403, "You are not the assigned responder for this request");
    }
    return emergency;
  }
}

module.exports = new EmergencyService();