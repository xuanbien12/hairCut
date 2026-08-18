const salaryConfigService = require("../services/salary-config.service");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const listConfigs = asyncHandler(async (req, res) => {
  const result = await salaryConfigService.listConfigs(req.query);
  res.status(200).json(new ApiResponse(200, "Lấy danh sách cấu hình lương thành công", result));
});

const listMyConfigs = asyncHandler(async (req, res) => {
  const result = await salaryConfigService.listMyConfigs(req.user.id, req.query);
  res.status(200).json(new ApiResponse(200, "Lấy cấu hình lương của tôi thành công", result));
});

const upsertMyConfig = asyncHandler(async (req, res) => {
  const { month, year, baseSalary } = req.body;
  const config = await salaryConfigService.upsertConfig({ user: req.user.id, month, year, baseSalary });
  res.status(200).json(new ApiResponse(200, "Lưu cấu hình lương thành công", config));
});

const bulkUpsertMyConfigs = asyncHandler(async (req, res) => {
  const { baseSalary, periods } = req.body;
  const configs = await salaryConfigService.bulkUpsertConfigs({ user: req.user.id, baseSalary, periods });
  res.status(200).json(new ApiResponse(200, "Cấu hình lương hàng loạt thành công", configs));
});

const deleteMyConfig = asyncHandler(async (req, res) => {
  await salaryConfigService.deleteOwnConfig(req.user.id, req.params.id);
  res.status(200).json(new ApiResponse(200, "Xóa cấu hình lương thành công", null));
});

const upsertConfig = asyncHandler(async (req, res) => {
  const { user, month, year, baseSalary } = req.body;
  const config = await salaryConfigService.upsertConfig({ user, month, year, baseSalary });
  res.status(200).json(new ApiResponse(200, "Lưu cấu hình lương thành công", config));
});

const bulkUpsertConfigs = asyncHandler(async (req, res) => {
  const { user, baseSalary, periods } = req.body;
  const configs = await salaryConfigService.bulkUpsertConfigs({ user, baseSalary, periods });
  res.status(200).json(new ApiResponse(200, "Cấu hình lương hàng loạt thành công", configs));
});

const deleteConfig = asyncHandler(async (req, res) => {
  await salaryConfigService.deleteConfig(req.params.id);
  res.status(200).json(new ApiResponse(200, "Xóa cấu hình lương thành công", null));
});

module.exports = {
  listConfigs,
  upsertConfig,
  bulkUpsertConfigs,
  deleteConfig,
  listMyConfigs,
  upsertMyConfig,
  bulkUpsertMyConfigs,
  deleteMyConfig,
};
