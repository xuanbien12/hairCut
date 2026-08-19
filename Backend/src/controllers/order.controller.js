const orderService = require("../services/order.service");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user, req.body);
  res.status(201).json(new ApiResponse(201, "Tạo đơn hàng thành công", order));
});

const listOrders = asyncHandler(async (req, res) => {
  const result = await orderService.listOrders(req.query);
  res.status(200).json(new ApiResponse(200, "Lấy danh sách đơn hàng thành công", result));
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Lấy thông tin đơn hàng thành công", order));
});

const updateOrder = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrder(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, "Cập nhật đơn hàng thành công", order));
});

const updateStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateStatus(req.params.id, req.body.status, req.user);
  res.status(200).json(new ApiResponse(200, "Cập nhật trạng thái đơn hàng thành công", order));
});

const updateDeliveryStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateDeliveryStatus(req.params.id, req.body.deliveryStatus, req.user);
  res.status(200).json(new ApiResponse(200, "Cập nhật trạng thái giao hàng thành công", order));
});

const updatePayment = asyncHandler(async (req, res) => {
  const order = await orderService.updatePayment(req.params.id, req.body.paidAmount);
  res.status(200).json(new ApiResponse(200, "Cập nhật thanh toán thành công", order));
});

const deleteOrder = asyncHandler(async (req, res) => {
  await orderService.deleteOrder(req.params.id);
  res.status(200).json(new ApiResponse(200, "Xóa đơn hàng thành công", null));
});

const getUnpaidOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getUnpaidOrders();
  res.status(200).json(new ApiResponse(200, "Lấy danh sách đơn chưa thanh toán thành công", orders));
});

const getRevenueSummary = asyncHandler(async (req, res) => {
  const data = await orderService.getRevenueSummary();
  res.status(200).json(new ApiResponse(200, "Lấy tổng doanh thu thành công", data));
});

const getRevenueByMonth = asyncHandler(async (req, res) => {
  const data = await orderService.getRevenueByMonth();
  res.status(200).json(new ApiResponse(200, "Lấy doanh thu theo tháng thành công", data));
});

const getRevenueBySalesperson = asyncHandler(async (req, res) => {
  const data = await orderService.getRevenueBySalesperson();
  res.status(200).json(new ApiResponse(200, "Lấy doanh thu & hoa hồng theo nhân viên thành công", data));
});

const getDashboardSummary = asyncHandler(async (req, res) => {
  const data = await orderService.getDashboardSummary(req.query);
  res.status(200).json(new ApiResponse(200, "Lấy tổng quan dashboard thành công", data));
});

module.exports = {
  createOrder,
  listOrders,
  getOrderById,
  updateOrder,
  updateStatus,
  updateDeliveryStatus,
  updatePayment,
  deleteOrder,
  getUnpaidOrders,
  getRevenueSummary,
  getRevenueByMonth,
  getRevenueBySalesperson,
  getDashboardSummary,
};
