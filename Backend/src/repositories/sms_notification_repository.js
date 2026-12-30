const CrudRepository = require("./crud_repository");
const { SmsNotification } = require("../models");

class SmsNotificationRepository extends CrudRepository {
  constructor() {
    super(SmsNotification);
  }

  findBySos(sosId) {
    return this.model.find({ sos: sosId }).sort({ createdAt: 1 });
  }

  findForContactAndKind(sosId, contactId, kind) {
    return this.model.findOne({ sos: sosId, contact: contactId, kind });
  }
}

module.exports = new SmsNotificationRepository();
