const CrudRepository = require("./crud_repository");
const { EmergencyContact } = require("../models");

class EmergencyContactRepository extends CrudRepository {
  constructor() {
    super(EmergencyContact);
  }

  findByOwner(ownerId) {
    return this.model.find({ owner: ownerId }).sort({ isPrimary: -1, createdAt: 1 });
  }

  findOwnedById(ownerId, contactId) {
    return this.model.findOne({ _id: contactId, owner: ownerId }).select("+otpHash +otpExpiresAt +otpAttempts +otpSentAt");
  }

  findOwnedByPhone(ownerId, phone) {
    return this.model.findOne({ owner: ownerId, phone });
  }

  countByOwner(ownerId) {
    return this.model.countDocuments({ owner: ownerId });
  }

  clearPrimary(ownerId) {
    return this.model.updateMany({ owner: ownerId, isPrimary: true }, { $set: { isPrimary: false } });
  }
}

module.exports = new EmergencyContactRepository();
