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

  /** $set field(s) và $push 1 bản ghi statusHistory trong cùng 1 lệnh update nguyên tử. */
  async pushStatusHistory(id, setFields, historyEntry) {
    return Order.findByIdAndUpdate(
      id,
      { $set: setFields, $push: { statusHistory: historyEntry } },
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

  async findUnpaid() {
    return Order.find({ balance: { $gt: 0 } }).sort({ createdAt: -1 });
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
}

module.exports = new OrderRepository();
