const { body } = require("express-validator");

const createCustomerValidator = [
  body("name").trim().notEmpty().withMessage("Tên khách hàng không được để trống"),
  body("phone").optional().trim(),
];

const updateCustomerValidator = [
  body("name").optional().trim().notEmpty().withMessage("Tên khách hàng không được để trống"),
  body("phone").optional().trim(),
];

module.exports = { createCustomerValidator, updateCustomerValidator };
