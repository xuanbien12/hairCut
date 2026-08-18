const express = require("express");
const salaryConfigController = require("../controllers/salary-config.controller");
const authenticate = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const validate = require("../middlewares/validate");
const { ROLES } = require("../constants/roles");
const {
  upsertSalaryConfigValidator,
  bulkSalaryConfigValidator,
  upsertMySalaryConfigValidator,
  bulkMySalaryConfigValidator,
} = require("../validators/salary-config.validator");

const router = express.Router();

// Tự cấu hình lương cơ bản của chính mình — mọi role đã đăng nhập, không cần admin.
router.get("/me", authenticate, salaryConfigController.listMyConfigs);
router.post(
  "/me",
  authenticate,
  upsertMySalaryConfigValidator,
  validate,
  salaryConfigController.upsertMyConfig
);
router.post(
  "/me/bulk",
  authenticate,
  bulkMySalaryConfigValidator,
  validate,
  salaryConfigController.bulkUpsertMyConfigs
);
router.delete("/me/:id", authenticate, salaryConfigController.deleteMyConfig);

// Admin xem/quản lý cấu hình lương của bất kỳ ai — dùng cho đối soát, không lộ ra UI hiện tại.
router.use(authenticate, authorize(ROLES.ADMIN));

router.get("/", salaryConfigController.listConfigs);
router.post("/", upsertSalaryConfigValidator, validate, salaryConfigController.upsertConfig);
router.post("/bulk", bulkSalaryConfigValidator, validate, salaryConfigController.bulkUpsertConfigs);
router.delete("/:id", salaryConfigController.deleteConfig);

module.exports = router;
