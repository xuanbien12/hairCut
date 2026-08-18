const express = require("express");
const customerController = require("../controllers/customer.controller");
const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");
const { createCustomerValidator } = require("../validators/customer.validator");

const router = express.Router();

router.use(authenticate);

router.get("/", customerController.listCustomers);
router.get("/:id", customerController.getCustomerById);
router.post("/", createCustomerValidator, validate, customerController.createCustomer);

module.exports = router;
