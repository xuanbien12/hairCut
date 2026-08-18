const Payroll = require("../models/payroll.model");

const USER_SUMMARY_FIELDS = "username fullName email";

class PayrollRepository {
  async create(payrollData) {
    return Payroll.create(payrollData);
  }

  async findById(id) {
    return Payroll.findById(id).populate("user", USER_SUMMARY_FIELDS);
  }

  async findByUserMonthYear(userId, month, year) {
    return Payroll.findOne({ user: userId, month, year });
  }

  async updateById(id, updateData) {
    return Payroll.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).populate(
      "user",
      USER_SUMMARY_FIELDS
    );
  }

  async deleteById(id) {
    return Payroll.findByIdAndDelete(id);
  }

  async findPaginated({ page, limit, userId, month, year }) {
    const filter = {};
    if (userId) filter.user = userId;
    if (month) filter.month = month;
    if (year) filter.year = year;

    const skip = (page - 1) * limit;

    const [payrolls, total] = await Promise.all([
      Payroll.find(filter)
        .populate("user", USER_SUMMARY_FIELDS)
        .sort({ year: -1, month: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Payroll.countDocuments(filter),
    ]);

    return { payrolls, total };
  }
}

module.exports = new PayrollRepository();
