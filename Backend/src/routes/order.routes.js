const express = require("express");
const orderController = require("../controllers/order.controller");
const authenticate = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const validate = require("../middlewares/validate");
const { ROLES } = require("../constants/roles");
const {
  createOrderValidator,
  updateOrderValidator,
  updateStatusValidator,
  updateDeliveryStatusValidator,
  updatePaymentValidator,
} = require("../validators/order.validator");

const router = express.Router();

router.use(authenticate);

// Báo cáo doanh thu/hoa hồng — chỉ admin, đăng ký trước "/:id" để không bị nuốt bởi param route
router.get("/reports/revenue", authorize(ROLES.ADMIN), orderController.getRevenueSummary);
router.get("/reports/revenue-by-month", authorize(ROLES.ADMIN), orderController.getRevenueByMonth);
router.get("/reports/revenue-by-salesperson", authorize(ROLES.ADMIN), orderController.getRevenueBySalesperson);
router.get("/reports/unpaid", orderController.getUnpaidOrders);

router.get("/", orderController.listOrders);
router.post("/", createOrderValidator, validate, orderController.createOrder);
router.get("/:id", orderController.getOrderById);
router.patch("/:id", updateOrderValidator, validate, orderController.updateOrder);
router.patch("/:id/status", updateStatusValidator, validate, orderController.updateStatus);
router.patch(
  "/:id/delivery-status",
  updateDeliveryStatusValidator,
  validate,
  orderController.updateDeliveryStatus
);
router.patch("/:id/payment", updatePaymentValidator, validate, orderController.updatePayment);
router.delete("/:id", authorize(ROLES.ADMIN), orderController.deleteOrder);

module.exports = router;
