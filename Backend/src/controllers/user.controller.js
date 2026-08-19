const userService = require("../services/user.service");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const listUsers = asyncHandler(async (req, res) => {
  const result = await userService.listUsers(req.query);
  res.status(200).json(new ApiResponse(200, "Lấy danh sách người dùng thành công", result));
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Lấy thông tin người dùng thành công", user));
});

const createUser = asyncHandler(async (req, res) => {
  const { username, fullName, email, password, avatar, role, baseSalary } = req.body;
  const user = await userService.createUser({ username, fullName, email, password, avatar, role, baseSalary });
  res.status(201).json(new ApiResponse(201, "Tạo người dùng thành công", user));
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUserByAdmin(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, "Cập nhật người dùng thành công", user));
});

const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  res.status(200).json(new ApiResponse(200, "Xóa người dùng thành công", null));
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateOwnProfile(req.user.id, req.body);
  res.status(200).json(new ApiResponse(200, "Cập nhật hồ sơ thành công", user));
});

const changeMyPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await userService.changeOwnPassword(req.user.id, currentPassword, newPassword);
  res.status(200).json(new ApiResponse(200, "Đổi mật khẩu thành công", null));
});

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateMyProfile,
  changeMyPassword,
};
