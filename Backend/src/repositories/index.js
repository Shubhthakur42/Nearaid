// src/repositories/index.js
const CrudRepository = require("./crud_repository");
const userRepository = require("./user_repository");
const emergencyRepository = require("./emergency_repository");

module.exports = { CrudRepository, userRepository, emergencyRepository };