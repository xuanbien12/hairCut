const { body } = require("express-validator");
const { ROLES } = require("../constants/roles");
const { registerValidator } = require("./auth.validator");

const baseSalaryValidator = body("baseSalary")
  .optional()
  .isFloat({ min: 0 })
  .withMessage("Lương cơ bản phải là số và không được âm");

const createUserValidator = [
  ...registerValidator,
  body("role")
    .optional()
    .isIn(Object.values(ROLES))
    .withMessage(`Vai trò phải là một trong: ${Object.values(ROLES).join(", ")}`),
  baseSalaryValidator,
];

const adminUpdateUserValidator = [
  body("username")
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Tên đăng nhập phải từ 3 đến 30 ký tự")
    .matches(/^[a-zA-Z0-9_.]+$/)
    .withMessage("Tên đăng nhập chỉ gồm chữ, số, dấu gạch dưới hoặc dấu chấm"),
  body("fullName").optional().trim().notEmpty().withMessage("Họ và tên không được để trống"),
  body("email").optional().trim().isEmail().withMessage("Email không hợp lệ").normalizeEmail(),
  body("avatar")
    .optional()
    .isURL({ require_tld: false })
    .withMessage("Ảnh đại diện phải là một URL hợp lệ"),
  body("password").optional().isLength({ min: 6 }).withMessage("Mật khẩu phải có ít nhất 6 ký tự"),
  body("isActive").optional().isBoolean().withMessage("isActive phải là true hoặc false"),
  body("role")
    .optional()
    .isIn(Object.values(ROLES))
    .withMessage(`Vai trò phải là một trong: ${Object.values(ROLES).join(", ")}`),
  baseSalaryValidator,
];

const updateProfileValidator = [
  body("username")
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Tên đăng nhập phải từ 3 đến 30 ký tự")
    .matches(/^[a-zA-Z0-9_.]+$/)
    .withMessage("Tên đăng nhập chỉ gồm chữ, số, dấu gạch dưới hoặc dấu chấm"),
  body("fullName").optional().trim().notEmpty().withMessage("Họ và tên không được để trống"),
  body("email").optional().trim().isEmail().withMessage("Email không hợp lệ").normalizeEmail(),
  body("avatar")
    .optional()
    .isURL({ require_tld: false })
    .withMessage("Ảnh đại diện phải là một URL hợp lệ"),
  baseSalaryValidator,
];

const changePasswordValidator = [
  body("currentPassword").notEmpty().withMessage("Vui lòng nhập mật khẩu hiện tại"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("Mật khẩu mới phải có ít nhất 6 ký tự"),
];

module.exports = {
  createUserValidator,
  adminUpdateUserValidator,
  updateProfileValidator,
  changePasswordValidator,
};
