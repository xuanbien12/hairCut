const mongoose = require("mongoose");
const Order = require("../models/order.model");
const regexEscape = require("../utils/regexEscape");

class OrderRepository {
  async create(orderData) {
    return Order.create(orderData);
  }

  async findById(id) {
    return Order.findById(id);
  }

  async findByOrderId(orderId) {
    return Order.findOne({ orderId });
  }

  async updateById(id, updateData) {
    return Order.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  /** $set field(s) và $push 1 hoặc nhiều bản ghi statusHistory trong cùng 1 lệnh update nguyên tử. */
  async pushStatusHistory(id, setFields, historyEntry) {
    const entries = Array.isArray(historyEntry) ? historyEntry : [historyEntry];
    return Order.findByIdAndUpdate(
      id,
      { $set: setFields, $push: { statusHistory: { $each: entries } } },
      { new: true, runValidators: true }
    );
  }

  async deleteById(id) {
    return Order.findByIdAndDelete(id);
  }

  async findPaginated({
    page,
    limit,
    search,
    status,
    deliveryStatus,
    salespersonId,
    customerId,
    fromDate,
    toDate,
    sortBy,
  }) {
    const filter = {};

    if (search) {
      const regex = new RegExp(regexEscape(search), "i");
      filter.$or = [{ orderId: regex }, { "customer.name": regex }, { "customer.phone": regex }];
    }
    if (status) filter.status = status;
    if (deliveryStatus) filter.deliveryStatus = deliveryStatus;
    if (salespersonId) filter["salesperson.staffId"] = salespersonId;
    if (customerId) filter["customer.customerId"] = customerId;
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = new Date(fromDate);
      if (toDate) filter.createdAt.$lte = new Date(toDate);
    }

    const SORT_MAP = {
      total_desc: { "summary.totalVND": -1 },
      total_asc: { "summary.totalVND": 1 },
    };
    const sort = SORT_MAP[sortBy] || { createdAt: -1 };

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filter).sort(sort).skip(skip).limit(limit),
      Order.countDocuments(filter),
    ]);

    return { orders, total };
  }

  /** Dùng để chặn xóa khách hàng còn đơn hàng đã hoàn thành gắn với họ. */
  async existsCompletedByCustomerId(customerId) {
    return Order.exists({ "customer.customerId": customerId, status: "completed" });
  }

  /** Thống kê mua hàng của 1 khách — dùng cho modal "Xem đơn hàng" ở trang Khách hàng. */
  async getCustomerStats(customerId) {
    const customerObjectId = new mongoose.Types.ObjectId(customerId);

    const [totalOrders, completedResult] = await Promise.all([
      Order.countDocuments({ "customer.customerId": customerObjectId }),
      Order.aggregate([
        { $match: { "customer.customerId": customerObjectId, status: "completed" } },
        {
          $group: {
            _id: null,
            completedOrders: { $sum: 1 },
            totalRevenue: { $sum: "$summary.totalVND" },
            lastPurchaseAt: { $max: "$createdAt" },
          },
        },
      ]),
    ]);

    const completed = completedResult[0] || { completedOrders: 0, totalRevenue: 0, lastPurchaseAt: null };
    return {
      totalOrders,
      completedOrders: completed.completedOrders,
      totalRevenue: completed.totalRevenue,
      lastPurchaseAt: completed.lastPurchaseAt,
    };
  }

  /**
   * Thống kê hàng loạt (tổng số đơn + lần mua gần nhất) cho nhiều khách cùng
   * lúc — dùng cho cột "Tổng đơn hàng" / "Lần mua gần nhất" ở trang danh sách
   * Khách hàng, tránh N+1 query (1 aggregate thay vì gọi getCustomerStats
   * riêng cho từng khách trong trang). lastPurchaseAt chỉ tính đơn đã hoàn
   * thành (giống getCustomerStats/CustomerOrdersModal — "mua" = đơn completed).
   */
  async getStatsForCustomerIds(customerIds) {
    const objectIds = customerIds.map((id) => new mongoose.Types.ObjectId(id));
    const rows = await Order.aggregate([
      { $match: { "customer.customerId": { $in: objectIds } } },
      {
        $group: {
          _id: "$customer.customerId",
          totalOrders: { $sum: 1 },
          lastPurchaseAt: {
            $max: { $cond: [{ $eq: ["$status", "completed"] }, "$createdAt", null] },
          },
        },
      },
    ]);

    const statsByCustomerId = new Map();
    rows.forEach((row) => {
      statsByCustomerId.set(String(row._id), {
        totalOrders: row.totalOrders,
        lastPurchaseAt: row.lastPurchaseAt,
      });
    });
    return statsByCustomerId;
  }

  async findUnpaid() {
    return Order.find({ balance: { $gt: 0 } }).sort({ createdAt: -1 });
  }

  /**
   * Thống kê đơn hàng completed theo từng tháng trong 1 năm, cho 1 nhân viên
   * — dùng cho biểu đồ/tổng quan lương theo năm (payroll.service.getYearlyOverview).
   * Lọc theo createdAt (ngày tạo đơn), khớp quy ước đã dùng ở getRevenueByMonth.
   */
  async getMonthlyStatsForSalesperson(salespersonId, year) {
    const fromDate = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
    const toDate = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));

    const rows = await Order.aggregate([
      {
        $match: {
          "salesperson.staffId": new mongoose.Types.ObjectId(salespersonId),
          status: "completed",
          createdAt: { $gte: fromDate, $lte: toDate },
        },
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          totalOrders: { $sum: 1 },
          totalOrderValueVND: { $sum: "$summary.totalVND" },
          totalOrderValueUSD: { $sum: "$summary.totalUSD" },
          totalCommission: { $sum: "$commission" },
        },
      },
    ]);

    const statsByMonth = new Map();
    rows.forEach((row) => {
      statsByMonth.set(row._id, {
        totalOrders: row.totalOrders,
        totalOrderValueVND: row.totalOrderValueVND,
        totalOrderValueUSD: row.totalOrderValueUSD,
        totalCommission: row.totalCommission,
      });
    });
    return statsByMonth;
  }

  async findBySalespersonAndPeriod({ salespersonId, fromDate, toDate, status }) {
    const filter = { "salesperson.staffId": salespersonId };
    if (status) filter.status = status;
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = fromDate;
      if (toDate) filter.createdAt.$lte = toDate;
    }
    return Order.find(filter).sort({ createdAt: -1 });
  }

  async getRevenueSummary() {
    const result = await Order.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$summary.totalVND" },
          totalCommission: { $sum: "$commission" },
          orderCount: { $sum: 1 },
        },
      },
    ]);
    return result[0] || { totalRevenue: 0, totalCommission: 0, orderCount: 0 };
  }

  async getRevenueByMonth() {
    return Order.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          totalRevenue: { $sum: "$summary.totalVND" },
          totalCommission: { $sum: "$commission" },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);
  }

  async getRevenueBySalesperson() {
    return Order.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: "$salesperson.staffId",
          salespersonName: { $first: "$salesperson.name" },
          totalRevenue: { $sum: "$summary.totalVND" },
          totalCommission: { $sum: "$commission" },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]);
  }

  /**
   * Tổng quan cho Dashboard nhân viên (không giới hạn admin, khác hẳn
   * /reports/revenue* — những report đó chỉ admin gọi được): tổng số đơn +
   * đếm theo từng trạng thái, cộng xu hướng theo NGÀY (nếu có lọc `month`)
   * hoặc theo THÁNG (nếu chỉ lọc `year`) — cùng quy ước "lọc năm -> theo
   * tháng, lọc tháng -> theo ngày" đã dùng ở trang Tiền lương. Trend chỉ
   * tính đơn completed (khớp getRevenueByMonth); tổng số đơn + đếm trạng
   * thái tính TẤT CẢ trạng thái trong đúng khoảng thời gian đang lọc.
   */
  async getDashboardSummary(year, month) {
    const isDayMode = Boolean(month);
    const fromDate = isDayMode
      ? new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0))
      : new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
    const toDate = isDayMode
      ? new Date(Date.UTC(year, month, 0, 23, 59, 59, 999))
      : new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));

    const [statusRows, trendRows] = await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: fromDate, $lte: toDate } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { status: "completed", createdAt: { $gte: fromDate, $lte: toDate } } },
        {
          $group: {
            _id: isDayMode ? { $dayOfMonth: "$createdAt" } : { $month: "$createdAt" },
            totalOrders: { $sum: 1 },
            totalRevenueVND: { $sum: "$summary.totalVND" },
          },
        },
      ]),
    ]);

    const statusBreakdown = { pending: 0, processing: 0, completed: 0, cancelled: 0 };
    let totalOrders = 0;
    statusRows.forEach((row) => {
      if (row._id in statusBreakdown) statusBreakdown[row._id] = row.count;
      totalOrders += row.count;
    });

    const trendByKey = new Map(trendRows.map((row) => [row._id, row]));
    const trendLength = isDayMode ? new Date(Date.UTC(year, month, 0)).getUTCDate() : 12;
    const trend = Array.from({ length: trendLength }, (_, i) => {
      const key = i + 1;
      const row = trendByKey.get(key);
      return {
        key,
        totalOrders: row ? row.totalOrders : 0,
        totalRevenueVND: row ? row.totalRevenueVND : 0,
      };
    });

    return { totalOrders, statusBreakdown, granularity: isDayMode ? "day" : "month", trend };
  }

  /**
   * Top khách hàng theo số lần mua (số đơn completed) và theo tổng giá trị
   * đã mua (tổng summary.totalVND của đơn completed) — dùng cho Dashboard
   * nhân viên. 1 aggregate + $facet để lấy cả 2 bảng xếp hạng trong 1 lượt
   * quét thay vì chạy 2 query riêng. fromDate/toDate optional — bỏ trống để
   * xếp hạng trên toàn bộ lịch sử thay vì theo 1 khoảng thời gian.
   */
  async getTopCustomers(limit, fromDate, toDate) {
    const match = { status: "completed", "customer.customerId": { $ne: null } };
    if (fromDate || toDate) {
      match.createdAt = {};
      if (fromDate) match.createdAt.$gte = fromDate;
      if (toDate) match.createdAt.$lte = toDate;
    }

    const rows = await Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$customer.customerId",
          name: { $last: "$customer.name" },
          phone: { $last: "$customer.phone" },
          totalOrders: { $sum: 1 },
          totalValueVND: { $sum: "$summary.totalVND" },
          totalValueUSD: { $sum: "$summary.totalUSD" },
          lastPurchaseAt: { $max: "$createdAt" },
        },
      },
      {
        $facet: {
          byFrequency: [{ $sort: { totalOrders: -1, totalValueVND: -1 } }, { $limit: limit }],
          byValue: [{ $sort: { totalValueVND: -1, totalOrders: -1 } }, { $limit: limit }],
        },
      },
    ]);

    const mapRow = (row) => ({
      customerId: row._id,
      name: row.name,
      phone: row.phone,
      totalOrders: row.totalOrders,
      totalValueVND: row.totalValueVND,
      totalValueUSD: row.totalValueUSD,
      lastPurchaseAt: row.lastPurchaseAt,
    });

    const [{ byFrequency = [], byValue = [] } = {}] = rows;
    return {
      byFrequency: byFrequency.map(mapRow),
      byValue: byValue.map(mapRow),
    };
  }
}

module.exports = new OrderRepository();
