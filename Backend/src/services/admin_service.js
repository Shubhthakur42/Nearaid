// src/services/admin_service.js
const { userRepository, emergencyRepository } = require("../repositories");
const { ApiError } = require("../utils");

class AdminService {
  // ---- User management ----

  async getAllUsers({ role, responderStatus, skip, limit } = {}) {
    const filter = {};
    if (role) filter.role = role;
    if (responderStatus) filter.responderStatus = responderStatus;
    return userRepository.findAllUsers(filter, { skip, limit });
  }

  async reviewResponder(userId, status) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    if (user.role !== "user") {
      throw new ApiError(400, "Only regular users can be reviewed as responders");
    }
    if (user.responderStatus === "none") {
      throw new ApiError(400, "This user has not applied to be a responder");
    }
    if (user.responderStatus === status) {
      throw new ApiError(400, `Application is already ${status}`);
    }

    return userRepository.updateById(userId, { responderStatus: status });
  }

  async getUserById(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    return user;
  }

  async setUserActiveStatus(userId, isActive, actingAdminId) {
    if (String(userId) === String(actingAdminId)) {
      throw new ApiError(400, "Admins cannot deactivate their own account");
    }

    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return userRepository.setActiveStatus(userId, isActive);
  }

  // ---- Platform-wide emergency visibility ----

  async getAllEmergencies({ status, skip, limit } = {}) {
    const filter = {};
    if (status) filter.status = status;

    return emergencyRepository.findAllEmergencies(filter, { skip, limit });
  }

  async getPlatformStats() {
    const [totalUsers, approvedResponders, pendingApplications, openEmergencies, resolvedEmergencies] =
      await Promise.all([
        userRepository.count({}),
        userRepository.count({ responderStatus: "approved" }),
        userRepository.count({ responderStatus: "pending" }),
        emergencyRepository.count({ status: "open" }),
        emergencyRepository.count({ status: "resolved" }),
      ]);

    return { totalUsers, approvedResponders, pendingApplications, openEmergencies, resolvedEmergencies };
  }
}

module.exports = new AdminService();