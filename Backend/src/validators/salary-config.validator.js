const { body } = require("express-validator");

const upsertSalaryConfigValidator = [
  body("user")
    .notEmpty()
    .withMessage("Vui lòng chọn người dùng")
    .isMongoId()
    .withMessage("ID người dùng không hợp lệ"),
  body("month").isInt({ min: 1, max: 12 }).withMessage("Tháng phải từ 1 đến 12"),
  body("year").isInt({ min: 2000, max: 2100 }).withMessage("Năm không hợp lệ"),
  body("baseSalary").isFloat({ min: 0 }).withMessage("Lương cơ bản phải là số và không được âm"),
];

const bulkSalaryConfigValidator = [
  body("user")
    .notEmpty()
    .withMessage("Vui lòng chọn người dùng")
    .isMongoId()
    .withMessage("ID người dùng không hợp lệ"),
  body("baseSalary").isFloat({ min: 0 }).withMessage("Lương cơ bản phải là số và không được âm"),
  body("periods").isArray({ min: 1 }).withMessage("Cần chọn ít nhất 1 tháng"),
  body("periods.*.month").isInt({ min: 1, max: 12 }).withMessage("Tháng phải từ 1 đến 12"),
  body("periods.*.year").isInt({ min: 2000, max: 2100 }).withMessage("Năm không hợp lệ"),
];

const upsertMySalaryConfigValidator = [
  body("month").isInt({ min: 1, max: 12 }).withMessage("Tháng phải từ 1 đến 12"),
  body("year").isInt({ min: 2000, max: 2100 }).withMessage("Năm không hợp lệ"),
  body("baseSalary").isFloat({ min: 0 }).withMessage("Lương cơ bản phải là số và không được âm"),
];

const bulkMySalaryConfigValidator = [
  body("baseSalary").isFloat({ min: 0 }).withMessage("Lương cơ bản phải là số và không được âm"),
  body("periods").isArray({ min: 1 }).withMessage("Cần chọn ít nhất 1 tháng"),
  body("periods.*.month").isInt({ min: 1, max: 12 }).withMessage("Tháng phải từ 1 đến 12"),
  body("periods.*.year").isInt({ min: 2000, max: 2100 }).withMessage("Năm không hợp lệ"),
];

module.exports = {
  upsertSalaryConfigValidator,
  bulkSalaryConfigValidator,
  upsertMySalaryConfigValidator,
  bulkMySalaryConfigValidator,
};
