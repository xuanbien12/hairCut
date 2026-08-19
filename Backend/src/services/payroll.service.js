const payrollRepository = require("../repositories/payroll.repository");
const userRepository = require("../repositories/user.repository");
const orderRepository = require("../repositories/order.repository");
const salaryConfigService = require("./salary-config.service");
const ApiError = require("../utils/ApiError");
const pick = require("../utils/pick");
const { ORDER_STATUS } = require("../constants/order");

function customerKey(order) {
  return order.customer?.customerId || order.customer?.phone || order.customer?.name;
}

function monthRange(month, year) {
  const fromDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const toDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
  return { fromDate, toDate };
}

async function findCompletedOrders(userId, month, year) {
  const { fromDate, toDate } = monthRange(month, year);
  return orderRepository.findBySalespersonAndPeriod({
    salespersonId: userId,
    fromDate,
    toDate,
    status: ORDER_STATUS.COMPLETED,
  });
}

// month/year/user/baseSalary/commission cố định khi tạo (baseSalary lấy từ
// cấu hình lương theo tháng, commission tự tính từ đơn hàng) — chỉ thưởng/
// khấu trừ/trạng thái trả lương được sửa sau.
const ADMIN_EDITABLE_FIELDS = ["bonus", "deduction", "note", "isPaid", "paidAt"];

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

function parsePagination(query = {}) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  return { page, limit };
}

class PayrollService {
  async listPayrolls(query = {}) {
    const { page, limit } = parsePagination(query);

    const filters = { page, limit };
    if (query.userId) filters.userId = query.userId;
    if (query.month) filters.month = parseInt(query.month, 10);
    if (query.year) filters.year = parseInt(query.year, 10);

    const { payrolls, total } = await payrollRepository.findPaginated(filters);

    return {
      items: payrolls.map((payroll) => payroll.toSafeObject()),
      pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) },
    };
  }

  async listMyPayrolls(userId, query = {}) {
    return this.listPayrolls({ ...query, userId });
  }

  async getPayrollById(id) {
    const payroll = await payrollRepository.findById(id);
    if (!payroll) {
      throw ApiError.notFound("Không tìm thấy bảng lương");
    }
    return payroll.toSafeObject();
  }

  async createPayroll({ user, month, year, bonus, deduction, note, isPaid }) {
    const targetUser = await userRepository.findById(user);
    if (!targetUser) {
      throw ApiError.notFound("Không tìm thấy người dùng");
    }

    const existing = await payrollRepository.findByUserMonthYear(user, month, year);
    if (existing) {
      throw ApiError.conflict("Bảng lương của người dùng này cho tháng/năm đã tồn tại");
    }

    const baseSalary = await salaryConfigService.getEffectiveBaseSalary(user, month, year);
    const orders = await findCompletedOrders(user, month, year);
    const commission = orders.reduce((sum, order) => sum + (order.commission || 0), 0);

    const paid = Boolean(isPaid);
    const created = await payrollRepository.create({
      user,
      month,
      year,
      baseSalary,
      commission,
      bonus: bonus ?? 0,
      deduction: deduction ?? 0,
      note,
      isPaid: paid,
      paidAt: paid ? new Date() : null,
    });

    const populated = await payrollRepository.findById(created._id);
    return populated.toSafeObject();
  }

  async updatePayroll(id, payload) {
    const payroll = await payrollRepository.findById(id);
    if (!payroll) {
      throw ApiError.notFound("Không tìm thấy bảng lương");
    }

    const updateData = pick(payload, ADMIN_EDITABLE_FIELDS);

    if (updateData.isPaid === true && !updateData.paidAt) {
      updateData.paidAt = new Date();
    } else if (updateData.isPaid === false) {
      updateData.paidAt = null;
    }

    const updated = await payrollRepository.updateById(id, updateData);
    return updated.toSafeObject();
  }

  async deletePayroll(id) {
    const payroll = await payrollRepository.findById(id);
    if (!payroll) {
      throw ApiError.notFound("Không tìm thấy bảng lương");
    }
    await payrollRepository.deleteById(id);
  }

  /**
   * Tổng quan lương + đơn hàng của 1 user trong 1 tháng: bảng lương (nếu đã
   * có), số liệu tổng hợp (đơn hàng/khách hàng/giá trị VND+USD/hoa hồng —
   * chỉ tính đơn "completed", khớp quy ước của getRevenueSummary/...), và
   * danh sách đơn hàng completed trong tháng đó để hiển thị bảng chi tiết.
   *
   * `overview.totalCommission` tính "sống" từ đơn hàng hiện tại (có thể khác
   * `payroll.commission` nếu đơn hàng được sửa/thêm SAU khi bảng lương đã
   * được tạo — payroll.commission là snapshot đóng băng lúc tạo).
   *
   * Tháng CHƯA có bảng lương: baseSalary lấy theo cấu hình lương hiện hành
   * (giống getYearlyOverview) thay vì 0, netSalary = baseSalary ước tính +
   * hoa hồng sống (chưa có thưởng/khấu trừ vì chưa chốt bảng lương).
   */
  async getMonthOverview(userId, month, year) {
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);
    if (!m || m < 1 || m > 12 || !y) {
      throw ApiError.badRequest("Tháng/năm không hợp lệ");
    }

    const payroll = await payrollRepository.findByUserMonthYear(userId, m, y);
    const orders = await findCompletedOrders(userId, m, y);

    const distinctCustomers = new Set(orders.map(customerKey).filter(Boolean));
    const totalOrderValue = orders.reduce((sum, order) => sum + (order.summary?.totalVND || 0), 0);
    const totalOrderValueUSD = orders.reduce((sum, order) => sum + (order.summary?.totalUSD || 0), 0);
    const totalCommission = orders.reduce((sum, order) => sum + (order.commission || 0), 0);
    const baseSalary = payroll
      ? payroll.baseSalary
      : await salaryConfigService.getEffectiveBaseSalary(userId, m, y);
    const netSalary = payroll
      ? payroll.baseSalary + payroll.commission + payroll.bonus - payroll.deduction
      : baseSalary + totalCommission;

    return {
      payroll: payroll ? payroll.toSafeObject() : null,
      overview: {
        baseSalary,
        netSalary,
        totalOrders: orders.length,
        totalCustomers: distinctCustomers.size,
        totalOrderValue,
        totalOrderValueUSD,
        totalCommission,
      },
      orders: orders.map((order) => order.toSafeObject()),
    };
  }

  /**
   * Tổng quan lương CẢ NĂM của 1 user — 12 tháng, mỗi tháng gộp bảng lương
   * (nếu admin đã tạo — baseSalary/netSalary/isPaid lấy nguyên từ đó) với số
   * liệu bán hàng "sống" từ đơn hàng completed (totalOrders/giá trị VND+USD/
   * hoa hồng — độc lập với việc đã có bảng lương hay chưa). Dùng cho các
   * khối thống kê + biểu đồ theo tháng + xác định tháng lương cao/thấp nhất
   * ở trang Tiền lương (chỉ tính trong số các tháng ĐÃ có bảng lương —
   * tháng chưa tạo bảng lương thì netSalary "ước tính" không có ý nghĩa
   * "thấp nhất", vì chưa chốt thưởng/khấu trừ).
   *
   * Tháng CHƯA có bảng lương: baseSalary vẫn lấy theo cấu hình lương hiện
   * hành (getEffectiveBaseSalary — giống hệt logic sẽ dùng khi admin tạo
   * bảng lương thật) thay vì trả về 0 — nếu không, nhân viên đã cấu hình
   * lương từ trước sẽ thấy "Lương cơ bản: 0đ" gây hiểu nhầm là lỗi hệ
   * thống. netSalary tháng này = baseSalary ước tính + hoa hồng sống (chưa
   * có thưởng/khấu trừ vì bảng lương chưa được chốt).
   */
  async getYearlyOverview(userId, year) {
    const y = parseInt(year, 10);
    if (!y) {
      throw ApiError.badRequest("Năm không hợp lệ");
    }

    const [payrolls, orderStatsByMonth] = await Promise.all([
      payrollRepository.findByUserYear(userId, y),
      orderRepository.getMonthlyStatsForSalesperson(userId, y),
    ]);

    const payrollByMonth = new Map(payrolls.map((p) => [p.month, p]));
    const emptyOrderStats = { totalOrders: 0, totalOrderValueVND: 0, totalOrderValueUSD: 0, totalCommission: 0 };

    const months = await Promise.all(
      Array.from({ length: 12 }, async (_, i) => {
        const month = i + 1;
        const payroll = payrollByMonth.get(month);
        const orderStats = orderStatsByMonth.get(month) || emptyOrderStats;

        if (payroll) {
          const netSalary = payroll.baseSalary + payroll.commission + payroll.bonus - payroll.deduction;
          return {
            month,
            hasPayroll: true,
            baseSalary: payroll.baseSalary,
            netSalary,
            isPaid: payroll.isPaid,
            ...orderStats,
          };
        }

        const projectedBaseSalary = await salaryConfigService.getEffectiveBaseSalary(userId, month, y);
        return {
          month,
          hasPayroll: false,
          baseSalary: projectedBaseSalary,
          netSalary: projectedBaseSalary + orderStats.totalCommission,
          isPaid: false,
          ...orderStats,
        };
      })
    );

    const summary = months.reduce(
      (acc, m) => {
        acc.totalBaseSalary += m.baseSalary;
        acc.totalNetSalary += m.netSalary;
        acc.totalCommission += m.totalCommission;
        acc.totalOrders += m.totalOrders;
        acc.totalOrderValueVND += m.totalOrderValueVND;
        acc.totalOrderValueUSD += m.totalOrderValueUSD;
        return acc;
      },
      {
        totalBaseSalary: 0,
        totalNetSalary: 0,
        totalCommission: 0,
        totalOrders: 0,
        totalOrderValueVND: 0,
        totalOrderValueUSD: 0,
      }
    );

    const paidMonths = months.filter((m) => m.hasPayroll);
    const highestMonth = paidMonths.length
      ? paidMonths.reduce((a, b) => (b.netSalary > a.netSalary ? b : a))
      : null;
    const lowestMonth = paidMonths.length
      ? paidMonths.reduce((a, b) => (b.netSalary < a.netSalary ? b : a))
      : null;

    return {
      year: y,
      months,
      summary: {
        ...summary,
        highestMonth: highestMonth ? { month: highestMonth.month, netSalary: highestMonth.netSalary } : null,
        lowestMonth: lowestMonth ? { month: lowestMonth.month, netSalary: lowestMonth.netSalary } : null,
      },
    };
  }
}

module.exports = new PayrollService();
