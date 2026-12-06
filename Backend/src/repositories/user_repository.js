// src/repositories/user_repository.js
const CrudRepository = require("./crud_repository");
const { User } = require("../models");

class UserRepository extends CrudRepository {
  constructor() {
    super(User); // wires the generic CRUD methods to the User model
  }

  // Custom: find by email, explicitly including password
  // (needed only for login — password is `select: false` by default)
  async findByEmailWithPassword(email) {
    return this.model.findOne({ email }).select("+password");
  }

  // Custom: find by email without password (general lookups)
  async findByEmail(email) {
    return this.model.findOne({ email });
  }

  // Custom: attach/update refresh token on a user
  async updateRefreshToken(userId, refreshToken) {
    return this.model.findByIdAndUpdate(
      userId,
      { refreshToken },
      { new: true }
    );
  }

  // Custom: clear refresh token on logout
  async clearRefreshToken(userId) {
    return this.model.findByIdAndUpdate(
      userId,
      { $unset: { refreshToken: 1 } },
      { new: true }
    );
  }

  // Custom (used later): find nearby verified responders
  async findNearbyResponders(coordinates, maxDistanceMeters = 5000) {
    return this.model.find({
      responderStatus: "approved",
      isActive: true,
      location: {
        $near: {
          $geometry: { type: "Point", coordinates },
          $maxDistance: maxDistanceMeters,
        },
      },
    });
  }
  // add these methods inside the UserRepository class

// Admin: list all users, optionally filtered by role
async findAllUsers(filter = {}, options = {}) {
  const { skip = 0, limit = 20, sort = { createdAt: -1 } } = options;
  return this.model.find(filter).sort(sort).skip(skip).limit(limit);
}

// Admin: deactivate/ban a user
async setActiveStatus(userId, isActive) {
  return this.model.findByIdAndUpdate(
    userId,
    { $set: { isActive } },
    { new: true }
  );
}
}


module.exports = new UserRepository();