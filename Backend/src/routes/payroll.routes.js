const express = require("express");
const payrollController = require("../controllers/payroll.controller");
const authenticate = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const validate = require("../middlewares/validate");
const { ROLES } = require("../constants/roles");
const { createPayrollValidator, updatePayrollValidator } = require("../validators/payroll.validator");

const router = express.Router();

router.get("/me", authenticate, payrollController.listMyPayrolls);
router.get("/me/overview", authenticate, payrollController.getMyMonthOverview);
router.get("/me/yearly-overview", authenticate, payrollController.getMyYearlyOverview);

router.get("/", authenticate, authorize(ROLES.ADMIN), payrollController.listPayrolls);
router.get("/:id", authenticate, authorize(ROLES.ADMIN), payrollController.getPayrollById);
router.post(
  "/",
  authenticate,
  authorize(ROLES.ADMIN),
  createPayrollValidator,
  validate,
  payrollController.createPayroll
);
router.patch(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  updatePayrollValidator,
  validate,
  payrollController.updatePayroll
);
router.delete("/:id", authenticate, authorize(ROLES.ADMIN), payrollController.deletePayroll);

module.exports = router;
