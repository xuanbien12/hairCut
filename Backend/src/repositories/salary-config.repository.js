const SalaryConfig = require("../models/salary-config.model");

const USER_SUMMARY_FIELDS = "username fullName email";

class SalaryConfigRepository {
  async findByUserMonthYear(userId, month, year) {
    return SalaryConfig.findOne({ user: userId, month, year });
  }

  /** Cấu hình gần nhất trước 1 tháng/năm — dùng làm fallback khi tháng đó chưa được cấu hình riêng. */
  async findLatestBefore(userId, month, year) {
    return SalaryConfig.findOne({
      user: userId,
      $or: [{ year: { $lt: year } }, { year, month: { $lt: month } }],
    }).sort({ year: -1, month: -1 });
  }

  async upsertOne({ user, month, year, baseSalary }) {
    return SalaryConfig.findOneAndUpdate(
      { user, month, year },
      { $set: { baseSalary } },
      { new: true, upsert: true, runValidators: true }
    );
  }

  async upsertMany(configs) {
    if (configs.length === 0) return;
    const ops = configs.map(({ user, month, year, baseSalary }) => ({
      updateOne: {
        filter: { user, month, year },
        update: { $set: { baseSalary } },
        upsert: true,
      },
    }));
    await SalaryConfig.bulkWrite(ops);
  }

  async findById(id) {
    return SalaryConfig.findById(id).populate("user", USER_SUMMARY_FIELDS);
  }

  async deleteById(id) {
    return SalaryConfig.findByIdAndDelete(id);
  }

  async findPaginated({ page, limit, userId, year }) {
    const filter = {};
    if (userId) filter.user = userId;
    if (year) filter.year = year;

    const skip = (page - 1) * limit;

    const [configs, total] = await Promise.all([
      SalaryConfig.find(filter)
        .populate("user", USER_SUMMARY_FIELDS)
        .sort({ year: -1, month: -1 })
        .skip(skip)
        .limit(limit),
      SalaryConfig.countDocuments(filter),
    ]);

    return { configs, total };
  }
}

module.exports = new SalaryConfigRepository();
