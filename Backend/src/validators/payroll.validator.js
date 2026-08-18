const { body } = require("express-validator");

const createPayrollValidator = [
  body("user")
    .notEmpty()
    .withMessage("Vui lòng chọn người dùng")
    .isMongoId()
    .withMessage("ID người dùng không hợp lệ"),
  body("month").isInt({ min: 1, max: 12 }).withMessage("Tháng phải từ 1 đến 12"),
  body("year").isInt({ min: 2000, max: 2100 }).withMessage("Năm không hợp lệ"),
  body("bonus").optional().isFloat({ min: 0 }).withMessage("Thưởng phải là số và không được âm"),
  body("deduction").optional().isFloat({ min: 0 }).withMessage("Khấu trừ phải là số và không được âm"),
  body("note").optional().trim().isLength({ max: 500 }).withMessage("Ghi chú tối đa 500 ký tự"),
  body("isPaid").optional().isBoolean().withMessage("isPaid phải là true hoặc false"),
];

const updatePayrollValidator = [
  body("bonus").optional().isFloat({ min: 0 }).withMessage("Thưởng phải là số và không được âm"),
  body("deduction").optional().isFloat({ min: 0 }).withMessage("Khấu trừ phải là số và không được âm"),
  body("note").optional().trim().isLength({ max: 500 }).withMessage("Ghi chú tối đa 500 ký tự"),
  body("isPaid").optional().isBoolean().withMessage("isPaid phải là true hoặc false"),
  body("paidAt").optional().isISO8601().withMessage("Ngày trả lương không hợp lệ"),
];

module.exports = { createPayrollValidator, updatePayrollValidator };
