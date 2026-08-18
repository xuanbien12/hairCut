const authService = require("../services/auth.service");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const register = asyncHandler(async (req, res) => {
  const { username, fullName, email, password, avatar } = req.body;
  const result = await authService.register({ username, fullName, email, password, avatar });
  res.status(201).json(new ApiResponse(201, "Đăng ký thành công", result));
});

const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const result = await authService.login({ identifier, password });
  res.status(200).json(new ApiResponse(200, "Đăng nhập thành công", result));
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const result = await authService.refreshAccessToken(refreshToken);
  res.status(200).json(new ApiResponse(200, "Làm mới token thành công", result));
});

const getMe = asyncHandler(async (req, res) => {
  const profile = await authService.getProfile(req.user.id);
  res.status(200).json(new ApiResponse(200, "Lấy thông tin thành công", profile));
});

module.exports = { register, login, refresh, getMe };
