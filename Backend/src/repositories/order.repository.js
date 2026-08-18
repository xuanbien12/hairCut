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

  async findPaginated({ page, limit, search, status, deliveryStatus, salespersonId, customerId, fromDate, toDate }) {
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

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(filter),
    ]);

    return { orders, total };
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
