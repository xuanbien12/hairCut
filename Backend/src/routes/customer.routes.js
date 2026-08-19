const express = require("express");
const customerController = require("../controllers/customer.controller");
const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");
const { createCustomerValidator, updateCustomerValidator } = require("../validators/customer.validator");

const router = express.Router();

router.use(authenticate);

router.get("/", customerController.listCustomers);
// Dashboard nhân viên — đăng ký trước "/:id" để không bị nuốt bởi param route.
router.get("/reports/top", customerController.getTopCustomers);
router.get("/:id", customerController.getCustomerById);
router.get("/:id/orders", customerController.getCustomerOrderSummary);
router.post("/", createCustomerValidator, validate, customerController.createCustomer);
router.patch("/:id", updateCustomerValidator, validate, customerController.updateCustomer);
router.delete("/:id", customerController.deleteCustomer);

module.exports = router;
