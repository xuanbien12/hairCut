const Customer = require("../models/customer.model");
const regexEscape = require("../utils/regexEscape");

class CustomerRepository {
  async create(data) {
    return Customer.create(data);
  }

  async findById(id) {
    return Customer.findById(id);
  }

  async findPaginated({ page, limit, search }) {
    const filter = {};

    if (search) {
      const regex = new RegExp(regexEscape(search), "i");
      filter.$or = [{ name: regex }, { phone: regex }];
    }

    const skip = (page - 1) * limit;

    const [customers, total] = await Promise.all([
      Customer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Customer.countDocuments(filter),
    ]);

    return { customers, total };
  }
}

module.exports = new CustomerRepository();
