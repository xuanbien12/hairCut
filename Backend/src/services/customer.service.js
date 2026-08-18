const customerRepository = require("../repositories/customer.repository");
const orderRepository = require("../repositories/order.repository");
const ApiError = require("../utils/ApiError");
const pick = require("../utils/pick");

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;
const ORDER_SORT_VALUES = new Set(["total_desc", "total_asc"]);

const CUSTOMER_UPDATABLE_FIELDS = ["name", "phone", "source"];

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

  async updateCustomer(id, payload) {
    const updateData = pick(payload, CUSTOMER_UPDATABLE_FIELDS);
    const updated = await customerRepository.updateById(id, updateData);
    if (!updated) {
      throw ApiError.notFound("Không tìm thấy khách hàng");
    }
    return updated.toSafeObject();
  }

  async deleteCustomer(id) {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw ApiError.notFound("Không tìm thấy khách hàng");
    }

    // Đơn hàng luôn tự lưu lại tên/SĐT khách ngay lúc tạo (xem resolveCustomer
    // ở order.service.js) nên xóa Customer không làm mất thông tin hiển thị
    // trên đơn cũ. Nhưng với đơn ĐÃ HOÀN THÀNH — coi như hồ sơ giao dịch cuối
    // cùng, phải giữ liên kết khách hàng nguyên vẹn — nên chặn xóa nếu khách
    // còn bất kỳ đơn hoàn thành nào.
    const hasCompletedOrder = await orderRepository.existsCompletedByCustomerId(id);
    if (hasCompletedOrder) {
      throw ApiError.conflict(
        "Không thể xóa khách hàng đã có đơn hàng hoàn thành. Đây là hồ sơ giao dịch cần được giữ lại."
      );
    }

    await customerRepository.deleteById(id);
  }

  /** Thống kê + danh sách đơn hàng của 1 khách — dùng cho modal "Xem đơn hàng". */
  async getCustomerOrderSummary(id, query = {}) {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw ApiError.notFound("Không tìm thấy khách hàng");
    }

    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
    const sortBy = ORDER_SORT_VALUES.has(query.sort) ? query.sort : undefined;

    const year = parseInt(query.year, 10) || undefined;
    const fromDate = year ? `${year}-01-01T00:00:00.000Z` : undefined;
    const toDate = year ? `${year}-12-31T23:59:59.999Z` : undefined;

    const [{ orders, total }, stats] = await Promise.all([
      orderRepository.findPaginated({
        page,
        limit,
        customerId: id,
        search: query.search,
        sortBy,
        fromDate,
        toDate,
      }),
      orderRepository.getCustomerStats(id),
    ]);

    return {
      customer: customer.toSafeObject(),
      stats: {
        totalOrders: stats.totalOrders,
        completedOrders: stats.completedOrders,
        totalRevenue: stats.totalRevenue,
        totalPoints: customer.points,
        lastPurchaseAt: stats.lastPurchaseAt,
      },
      orders: {
        items: orders.map((o) => o.toSafeObject()),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(Math.ceil(total / limit), 1),
        },
      },
    };
  }
}

module.exports = new CustomerService();
