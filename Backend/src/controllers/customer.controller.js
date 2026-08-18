const customerService = require("../services/customer.service");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const listCustomers = asyncHandler(async (req, res) => {
  const result = await customerService.listCustomers(req.query);
  res.status(200).json(new ApiResponse(200, "Lấy danh sách khách hàng thành công", result));
});

const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await customerService.getCustomerById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Lấy thông tin khách hàng thành công", customer));
});

const createCustomer = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const customer = await customerService.createCustomer({ name, phone });
  res.status(201).json(new ApiResponse(201, "Tạo khách hàng thành công", customer));
});

module.exports = { listCustomers, getCustomerById, createCustomer };
