// src/services/auth_service.js
const jwt = require("jsonwebtoken");
const { env } = require("../config");
const { userRepository } = require("../repositories");
const { ApiError } = require("../utils");

class AuthService {
  async register({ name, email, password, phone }) {
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new ApiError(409, "User with this email already exists");
    }

    // role is never taken from the client: every new account is a "user"
    const user = await userRepository.create({ name, email, password, phone });

    return this._sanitizeUser(user);
  }

  async login({ email, password }) {
    const user = await userRepository.findByEmailWithPassword(email);
    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }
    if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated. Contact support.");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    await userRepository.updateRefreshToken(user._id, refreshToken);

    return {
      user: this._sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  async logout(userId) {
    await userRepository.clearRefreshToken(userId);
    return true;
  }

  async refreshAccessToken(incomingRefreshToken) {
    if (!incomingRefreshToken) {
      throw new ApiError(401, "Refresh token is required");
    }

    let decoded;
    try {
      decoded = jwt.verify(incomingRefreshToken, env.REFRESH_TOKEN_SECRET);
    } catch (err) {
      throw new ApiError(401, "Invalid or expired refresh token");
    }

    const user = await userRepository.model
      .findById(decoded.id)
      .select("+refreshToken");

    if (!user || !user.refreshToken) {
      throw new ApiError(401, "Invalid refresh token");
    }

    if (incomingRefreshToken !== user.refreshToken) {
      throw new ApiError(401, "Refresh token is expired or already used");
    }

    const newAccessToken = user.generateAccessToken();
    const newRefreshToken = user.generateRefreshToken();
    await userRepository.updateRefreshToken(user._id, newRefreshToken);

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  _sanitizeUser(user) {
    const userObj = user.toObject ? user.toObject() : user;
    delete userObj.password;
    delete userObj.refreshToken;
    return userObj;
  }
}

module.exports = new AuthService();