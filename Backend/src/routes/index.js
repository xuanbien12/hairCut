const express = require("express");
const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");
const orderRoutes = require("./order.routes");
const customerRoutes = require("./customer.routes");
const payrollRoutes = require("./payroll.routes");
const salaryConfigRoutes = require("./salary-config.routes");
const uploadRoutes = require("./upload.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/orders", orderRoutes);
router.use("/customers", customerRoutes);
router.use("/payrolls", payrollRoutes);
router.use("/salary-configs", salaryConfigRoutes);
router.use("/uploads", uploadRoutes);

module.exports = router;
