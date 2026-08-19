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
    if (phone) {
      const existing = await customerRepository.findByPhone(phone);
      if (existing) {
        throw ApiError.conflict("Số điện thoại đã được dùng cho khách hàng khác");
      }
    }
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

    const statsByCustomerId = await orderRepository.getStatsForCustomerIds(
      customers.map((c) => c.id)
    );

    return {
      items: customers.map((c) => {
        const stats = statsByCustomerId.get(String(c.id)) || { totalOrders: 0, lastPurchaseAt: null };
        return { ...c.toSafeObject(), ...stats };
      }),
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
    if (updateData.phone) {
      const existing = await customerRepository.findByPhone(updateData.phone, id);
      if (existing) {
        throw ApiError.conflict("Số điện thoại đã được dùng cho khách hàng khác");
      }
    }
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

  /**
   * Dashboard nhân viên: tổng số khách hàng + 2 bảng xếp hạng (mua nhiều
   * lần nhất / mua tổng giá trị lớn nhất, chỉ tính đơn completed). `year`/
   * `month` optional — có `year` thì xếp hạng thu hẹp về đúng năm đó (thêm
   * `month` thì thu hẹp tiếp về đúng tháng), không có thì xếp hạng trên
   * toàn bộ lịch sử. totalCustomers luôn là tổng toàn hệ thống, không theo
   * khoảng thời gian lọc (khách hàng không "thuộc về" 1 tháng/năm).
   */
  async getTopCustomers(query = {}) {
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 5, 1), 20);
    const year = parseInt(query.year, 10) || undefined;
    const month = parseInt(query.month, 10) || undefined;

    let fromDate;
    let toDate;
    if (year) {
      const m = month && month >= 1 && month <= 12 ? month : undefined;
      fromDate = m ? new Date(Date.UTC(year, m - 1, 1, 0, 0, 0, 0)) : new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
      toDate = m
        ? new Date(Date.UTC(year, m, 0, 23, 59, 59, 999))
        : new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));
    }

    const [totalCustomers, top] = await Promise.all([
      customerRepository.count(),
      orderRepository.getTopCustomers(limit, fromDate, toDate),
    ]);
    return { totalCustomers, ...top };
  }
}

module.exports = new CustomerService();
