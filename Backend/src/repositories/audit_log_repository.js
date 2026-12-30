const CrudRepository = require("./crud_repository");
const { AuditLog } = require("../models");

class AuditLogRepository extends CrudRepository {
  constructor() {
    super(AuditLog);
  }
}

module.exports = new AuditLogRepository();
