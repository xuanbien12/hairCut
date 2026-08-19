const payrollService = require("../services/payroll.service");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const listPayrolls = asyncHandler(async (req, res) => {
  const result = await payrollService.listPayrolls(req.query);
  res.status(200).json(new ApiResponse(200, "Lấy danh sách bảng lương thành công", result));
});

const listMyPayrolls = asyncHandler(async (req, res) => {
  const result = await payrollService.listMyPayrolls(req.user.id, req.query);
  res.status(200).json(new ApiResponse(200, "Lấy bảng lương của tôi thành công", result));
});

const getMyMonthOverview = asyncHandler(async (req, res) => {
  const result = await payrollService.getMonthOverview(req.user.id, req.query.month, req.query.year);
  res.status(200).json(new ApiResponse(200, "Lấy tổng quan lương tháng thành công", result));
});

const getMyYearlyOverview = asyncHandler(async (req, res) => {
  const result = await payrollService.getYearlyOverview(req.user.id, req.query.year);
  res.status(200).json(new ApiResponse(200, "Lấy tổng quan lương theo năm thành công", result));
});

const getPayrollById = asyncHandler(async (req, res) => {
  const payroll = await payrollService.getPayrollById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Lấy bảng lương thành công", payroll));
});

const createPayroll = asyncHandler(async (req, res) => {
  const { user, month, year, bonus, deduction, note, isPaid } = req.body;
  const payroll = await payrollService.createPayroll({
    user,
    month,
    year,
    bonus,
    deduction,
    note,
    isPaid,
  });
  res.status(201).json(new ApiResponse(201, "Tạo bảng lương thành công", payroll));
});

const updatePayroll = asyncHandler(async (req, res) => {
  const payroll = await payrollService.updatePayroll(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, "Cập nhật bảng lương thành công", payroll));
});

const deletePayroll = asyncHandler(async (req, res) => {
  await payrollService.deletePayroll(req.params.id);
  res.status(200).json(new ApiResponse(200, "Xóa bảng lương thành công", null));
});

module.exports = {
  listPayrolls,
  listMyPayrolls,
  getMyMonthOverview,
  getMyYearlyOverview,
  getPayrollById,
  createPayroll,
  updatePayroll,
  deletePayroll,
};
