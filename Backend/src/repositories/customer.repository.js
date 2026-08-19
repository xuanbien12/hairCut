const Customer = require("../models/customer.model");
const regexEscape = require("../utils/regexEscape");

class CustomerRepository {
  async create(data) {
    return Customer.create(data);
  }

  async findById(id) {
    return Customer.findById(id);
  }

  /** excludeId dùng khi update — bỏ qua chính khách đang sửa lúc kiểm tra trùng SĐT. */
  async findByPhone(phone, excludeId) {
    if (!phone) return null;
    const filter = { phone };
    if (excludeId) filter._id = { $ne: excludeId };
    return Customer.findOne(filter);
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

  async count() {
    return Customer.countDocuments();
  }

  async updateById(id, updateData) {
    return Customer.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  async deleteById(id) {
    return Customer.findByIdAndDelete(id);
  }

  /** Cộng/trừ điểm tích lũy — dùng $inc để tránh race-condition khi nhiều
   * đơn của cùng khách đổi trạng thái gần nhau. delta có thể âm. */
  async incrementPoints(id, delta) {
    if (!delta) return;
    return Customer.findByIdAndUpdate(id, { $inc: { points: delta } }, { new: true });
  }
}

module.exports = new CustomerRepository();
