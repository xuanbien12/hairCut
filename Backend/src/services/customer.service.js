const customerRepository = require("../repositories/customer.repository");
const ApiError = require("../utils/ApiError");

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

class CustomerService {
  async createCustomer({ name, phone }) {
    const customer = await customerRepository.create({ name, phone });
    return customer.toSafeObject();
  }

  async listCustomers(query = {}) {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);

    const { customers, total } = await customerRepository.findPaginated({
      page,
      limit,
      search: query.search,
    });

    return {
      items: customers.map((c) => c.toSafeObject()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    };
  }

  async getCustomerById(id) {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw ApiError.notFound("Không tìm thấy khách hàng");
    }
    return customer.toSafeObject();
  }
}

module.exports = new CustomerService();
