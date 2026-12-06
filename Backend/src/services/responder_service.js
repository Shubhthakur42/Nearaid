// src/services/responder_service.js
const { userRepository } = require("../repositories");
const { ApiError } = require("../utils");

class ResponderService {
  async apply(userId, note) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    if (user.role !== "user") {
      throw new ApiError(400, "Only regular users can apply to be a responder");
    }
    if (user.responderStatus === "pending") {
      throw new ApiError(409, "Your application is already under review");
    }
    if (user.responderStatus === "approved") {
      throw new ApiError(409, "You are already an approved responder");
    }

    // status is "none" or "rejected": both may (re)apply
    return userRepository.updateById(userId, { responderStatus: "pending", responderNote: note });
  }
}

module.exports = new ResponderService();