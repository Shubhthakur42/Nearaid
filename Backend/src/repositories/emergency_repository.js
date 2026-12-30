// src/repositories/emergency_repository.js
const CrudRepository = require("./crud_repository");
const { Emergency } = require("../models");

class EmergencyRepository extends CrudRepository {
  constructor() {
    super(Emergency);
  }

  // Find one emergency with requester + responder details populated
  async findByIdPopulated(id) {
    return this.model
      .findById(id)
      .populate("requester", "name email phone")
      .populate("responder", "name email phone");
  }

  // Requester's own history of past emergencies
  async findByRequester(requesterId, options = {}) {
    const { skip = 0, limit = 20 } = options;
    return this.model
      .find({ requester: requesterId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
  }

  async findSosByRequester(requesterId, options = {}) {
    const { skip = 0, limit = 20 } = options;
    return this.model
      .find({ requester: requesterId, source: "sos" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
  }

  async findActiveSosByRequester(requesterId) {
    return this.model.findOne({
      requester: requesterId,
      source: "sos",
      status: { $in: ["open", "accepted", "responding"] },
    }).populate("responder", "name email phone");
  }

  // Responder's history of emergencies they responded to
  async findByResponder(responderId, options = {}) {
    const { skip = 0, limit = 20 } = options;
    return this.model
      .find({ responder: responderId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
  }

  // Find open emergencies near a given point (for responder's "nearby requests" view)
  async findOpenNearby(coordinates, maxDistanceMeters = 5000, excludeRequesterId = null) {
    const filter = {
      status: "open",
      location: {
        $near: {
          $geometry: { type: "Point", coordinates },
          $maxDistance: maxDistanceMeters,
        },
      },
    };
    if (excludeRequesterId) {
      filter.requester = { $ne: excludeRequesterId };
    }
    return this.model.find(filter);
  }

  // Atomic status update — used to prevent race conditions
  // e.g. two responders accepting the same request at the same time
  async updateStatusIfCurrentlyIs(id, expectedCurrentStatus, updateData) {
    const updated = await this.model.findOneAndUpdate(
      { _id: id, status: expectedCurrentStatus },
      { $set: updateData },
      { new: true, runValidators: true }
    );
    return updated; // null if the status didn't match — caller must handle this
  }
  // add this method inside the EmergencyRepository class

// Admin: view all emergency requests across the whole platform, optionally filtered by status
async findAllEmergencies(filter = {}, options = {}) {
  const { skip = 0, limit = 20, sort = { createdAt: -1 } } = options;
  return this.model
    .find(filter)
    .populate("requester", "name email phone")
    .populate("responder", "name email phone")
    .sort(sort)
    .skip(skip)
    .limit(limit);
}
}

module.exports = new EmergencyRepository();