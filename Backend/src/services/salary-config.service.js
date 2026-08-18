const salaryConfigRepository = require("../repositories/salary-config.repository");
const userRepository = require("../repositories/user.repository");
const ApiError = require("../utils/ApiError");

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

class SalaryConfigService {
  async listMyConfigs(userId, query = {}) {
    return this.listConfigs({ ...query, userId });
  }

  async listConfigs(query = {}) {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);

    const filters = { page, limit };
    if (query.userId) filters.userId = query.userId;
    if (query.year) filters.year = parseInt(query.year, 10);

    const { configs, total } = await salaryConfigRepository.findPaginated(filters);

    return {
      items: configs.map((config) => config.toSafeObject()),
      pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) },
    };
  }

  async upsertConfig({ user, month, year, baseSalary }) {
    const targetUser = await userRepository.findById(user);
    if (!targetUser) {
      throw ApiError.notFound("Không tìm thấy người dùng");
    }

    const saved = await salaryConfigRepository.upsertOne({ user, month, year, baseSalary });
    const populated = await salaryConfigRepository.findById(saved._id);
    return populated.toSafeObject();
  }

  async bulkUpsertConfigs({ user, baseSalary, periods }) {
    const targetUser = await userRepository.findById(user);
    if (!targetUser) {
      throw ApiError.notFound("Không tìm thấy người dùng");
    }
    if (!Array.isArray(periods) || periods.length === 0) {
      throw ApiError.badRequest("Cần chọn ít nhất 1 tháng để cấu hình");
    }

    const configs = periods.map(({ month, year }) => ({ user, month, year, baseSalary }));
    await salaryConfigRepository.upsertMany(configs);

    const saved = await Promise.all(
      periods.map(({ month, year }) => salaryConfigRepository.findByUserMonthYear(user, month, year))
    );
    return saved.filter(Boolean).map((config) => config.toSafeObject());
  }

  async deleteConfig(id) {
    const config = await salaryConfigRepository.findById(id);
    if (!config) {
      throw ApiError.notFound("Không tìm thấy cấu hình lương");
    }
    await salaryConfigRepository.deleteById(id);
  }

  /** Tự xóa cấu hình của chính mình — chặn user xóa cấu hình của người khác. */
  async deleteOwnConfig(userId, id) {
    const config = await salaryConfigRepository.findById(id);
    if (!config) {
      throw ApiError.notFound("Không tìm thấy cấu hình lương");
    }
    if (String(config.user._id) !== String(userId)) {
      throw ApiError.forbidden("Bạn không có quyền xóa cấu hình lương này");
    }
    await salaryConfigRepository.deleteById(id);
  }

  /**
   * Lương cơ bản áp dụng cho 1 user ở 1 tháng/năm cụ thể — ưu tiên cấu hình
   * đúng tháng đó, không có thì lấy cấu hình gần nhất trước đó (raise vẫn có
   * hiệu lực cho các tháng sau nếu chưa cấu hình riêng), cuối cùng fallback
   * về User.baseSalary hiện hành.
   */
  async getEffectiveBaseSalary(userId, month, year) {
    const exact = await salaryConfigRepository.findByUserMonthYear(userId, month, year);
    if (exact) return exact.baseSalary;

    const latestBefore = await salaryConfigRepository.findLatestBefore(userId, month, year);
    if (latestBefore) return latestBefore.baseSalary;

    const user = await userRepository.findById(userId);
    return user ? user.baseSalary : 0;
  }
}

module.exports = new SalaryConfigService();
