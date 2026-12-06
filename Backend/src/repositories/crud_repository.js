// src/repositories/crud_repository.js
const { ApiError } = require("../utils");

class CrudRepository {
  /**
   * @param {mongoose.Model} model - the Mongoose model this repository wraps
   */
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    return this.model.create(data);
  }

  async findById(id) {
    return this.model.findById(id);
  }

  async findOne(filter) {
    return this.model.findOne(filter);
  }

  async findAll(filter = {}, options = {}) {
    const { skip = 0, limit = 20, sort = { createdAt: -1 } } = options;
    return this.model.find(filter).sort(sort).skip(skip).limit(limit);
  }

  async updateById(id, data) {
    const updated = await this.model.findByIdAndUpdate(id, data, {
      new: true,          // return the updated doc, not the old one
      runValidators: true // enforce schema validation on update too
    });
    if (!updated) {
      throw new ApiError(404, "Resource not found");
    }
    return updated;
  }

  async deleteById(id) {
    const deleted = await this.model.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError(404, "Resource not found");
    }
    return deleted;
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter);
  }
}

module.exports = CrudRepository;