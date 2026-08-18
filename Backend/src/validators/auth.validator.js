const { body } = require("express-validator");

const registerValidator = [
  body("username")
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Tên đăng nhập phải từ 3 đến 30 ký tự")
    .matches(/^[a-zA-Z0-9_.]+$/)
    .withMessage("Tên đăng nhập chỉ gồm chữ, số, dấu gạch dưới hoặc dấu chấm"),
  body("fullName").trim().notEmpty().withMessage("Họ và tên không được để trống"),
  body("email").trim().isEmail().withMessage("Email không hợp lệ").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Mật khẩu phải có ít nhất 6 ký tự"),
  body("avatar").optional().isURL().withMessage("Ảnh đại diện phải là một URL hợp lệ"),
];

const loginValidator = [
  body("identifier").trim().notEmpty().withMessage("Vui lòng nhập tên đăng nhập hoặc email"),
  body("password").notEmpty().withMessage("Vui lòng nhập mật khẩu"),
];

const refreshValidator = [
  body("refreshToken").notEmpty().withMessage("Thiếu refresh token"),
];

module.exports = { registerValidator, loginValidator, refreshValidator };
