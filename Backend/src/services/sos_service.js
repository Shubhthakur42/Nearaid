const {
  emergencyRepository,
  auditLogRepository,
  userRepository,
} = require("../repositories");
const smsNotificationService = require("./sms_notification_service");
const { ApiError } = require("../utils");
const { env } = require("../config");

const ACTIVE_STATUSES = ["open", "accepted", "responding"];

const validateCoordinates = (coordinates) => {
  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    throw new ApiError(400, "Valid location coordinates are required");
  }
  const [lng, lat] = coordinates.map(Number);
  if (!Number.isFinite(lng) || !Number.isFinite(lat) || lng < -180 || lng > 180 || lat < -90 || lat > 90) {
    throw new ApiError(400, "Valid location coordinates are required");
  }
  return [lng, lat];
};

class SosService {
  async activate(owner, { coordinates, accuracy }, ip) {
    const location = validateCoordinates(coordinates);
    if (accuracy !== undefined && (!Number.isFinite(Number(accuracy)) || Number(accuracy) < 0)) {
      throw new ApiError(400, "Accuracy must be a non-negative number");
    }

    try {
      const sos = await emergencyRepository.create({
        requester: owner._id,
        type: "other",
        severity: "critical",
        description: "Emergency SOS",
        location: { type: "Point", coordinates: location },
        status: "open",
        source: "sos",
        accuracy: accuracy === undefined ? null : Number(accuracy),
        locationUpdatedAt: new Date(),
      });
      await this._audit(owner._id, "sos_activate", sos._id, ip);
      let notifications = [];
      try {
        notifications = await smsNotificationService.notifyActivation(sos, owner.name);
      } catch {
        notifications = [];
      }
      return { sos, notifications };
    } catch (error) {
      if (error && error.code === 11000) {
        throw new ApiError(409, "You already have an active SOS");
      }
      throw error;
    }
  }

  async getActive(ownerId) {
    const sos = await emergencyRepository.findActiveSosByRequester(ownerId);
    if (!sos) return null;
    return {
      sos,
      notifications: await smsNotificationService.listForSos(sos._id),
    };
  }

  async getHistory(ownerId, options) {
    return emergencyRepository.findSosByRequester(ownerId, options);
  }

  async cancel(ownerId, sosId, ip) {
    const sos = await this._getOwned(ownerId, sosId);
    if (!ACTIVE_STATUSES.includes(sos.status)) {
      throw new ApiError(400, "Only active SOS requests can be cancelled");
    }
    const updated = await emergencyRepository.updateById(sosId, {
      status: "cancelled",
      cancelledAt: new Date(),
    });
    await this._audit(ownerId, "sos_cancel", sosId, ip);
    try {
      const owner = await userRepository.findById(ownerId);
      await smsNotificationService.notifyEnded(updated, owner?.name || "The SOS owner");
    } catch {}
    return updated;
  }

  async markSafe(ownerId, sosId, ip) {
    const sos = await this._getOwned(ownerId, sosId);
    if (!ACTIVE_STATUSES.includes(sos.status)) {
      throw new ApiError(400, "Only active SOS requests can be marked safe");
    }
    const updated = await emergencyRepository.updateById(sosId, {
      status: "resolved",
      resolvedAt: new Date(),
    });
    await this._audit(ownerId, "sos_resolve", sosId, ip);
    try {
      const owner = await userRepository.findById(ownerId);
      await smsNotificationService.notifyEnded(updated, owner?.name || "The SOS owner");
    } catch {}
    return updated;
  }

  async updateLocation(ownerId, sosId, { coordinates, accuracy }, ip) {
    const sos = await this._getOwned(ownerId, sosId);
    if (!ACTIVE_STATUSES.includes(sos.status)) {
      throw new ApiError(400, "Location updates are only allowed while SOS is active");
    }
    const location = validateCoordinates(coordinates);
    if (accuracy !== undefined && (!Number.isFinite(Number(accuracy)) || Number(accuracy) < 0)) {
      throw new ApiError(400, "Accuracy must be a non-negative number");
    }

    const elapsed = sos.locationUpdatedAt
      ? Date.now() - new Date(sos.locationUpdatedAt).getTime()
      : env.SOS_LOCATION_UPDATE_INTERVAL_SECONDS * 1000;
    if (elapsed < env.SOS_LOCATION_UPDATE_INTERVAL_SECONDS * 1000) {
      throw new ApiError(429, "Please wait before updating the SOS location again");
    }

    const updates = {
      location: { type: "Point", coordinates: location },
      locationUpdatedAt: new Date(),
    };
    if (accuracy !== undefined) updates.accuracy = Number(accuracy);
    const updated = await emergencyRepository.updateById(sosId, updates);
    await this._audit(ownerId, "sos_location_update", sosId, ip);
    return updated;
  }

  async shareLocation(owner, sosId, data, ip) {
    const updated = await this.updateLocation(owner._id, sosId, data, ip);
    try {
      await smsNotificationService.notifyLocationUpdate(updated, owner.name);
    } catch {}
    return updated;
  }

  async _getOwned(ownerId, sosId) {
    const sos = await emergencyRepository.findById(sosId);
    if (!sos || sos.source !== "sos") {
      throw new ApiError(404, "SOS not found");
    }
    if (String(sos.requester) !== String(ownerId)) {
      throw new ApiError(403, "You can only manage your own SOS");
    }
    return sos;
  }

  async _audit(actorId, action, sosId, ip) {
    await auditLogRepository.create({
      actor: actorId,
      action,
      entity: `Emergency:${sosId}`,
      ip: ip || null,
    });
  }
}

module.exports = new SosService();
