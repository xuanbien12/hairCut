const { body } = require("express-validator");
const { ORDER_STATUS, DELIVERY_STATUS } = require("../constants/order");

const createOrderValidator = [
  body("orderId").optional().trim().notEmpty().withMessage("Mã đơn không được để trống nếu có nhập"),
  body("deliveryDate").optional().isISO8601().withMessage("Ngày giao không hợp lệ"),
  body("createdAt").optional().isISO8601().withMessage("Ngày tạo đơn không hợp lệ"),
  body("source").optional().trim(),

  body("customer.name").trim().notEmpty().withMessage("Tên khách hàng không được để trống"),
  body("customer.phone").optional().trim(),
  body("customer.note").optional().trim(),
  body("customer.customerId").optional().isMongoId().withMessage("customerId không hợp lệ"),

  body("items").optional().isArray().withMessage("items phải là mảng"),
  body("items.*.productName").trim().notEmpty().withMessage("Tên sản phẩm không được để trống"),
  body("items.*.quantity").isFloat({ min: 1 }).withMessage("Số lượng phải lớn hơn 0"),
  body("items.*.unitPrice").isFloat({ min: 0 }).withMessage("Đơn giá không được âm"),
  body("items.*.productId").optional().trim(),

  body("summary.subtotal").optional().isFloat({ min: 0 }).withMessage("Tổng tiền hàng không hợp lệ"),
  body("summary.shipping").optional().isFloat({ min: 0 }).withMessage("Phí vận chuyển không hợp lệ"),
  body("summary.totalUSD").optional().isFloat({ min: 0 }).withMessage("Số tiền (USD) không hợp lệ"),
  body("summary.exchangeRate").optional().isFloat({ min: 0 }).withMessage("Tỉ giá không hợp lệ"),

  body("commissionPercent")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("% hoa hồng phải từ 0 đến 100"),
  body("paidAmount").optional().isFloat({ min: 0 }).withMessage("Số tiền đã thanh toán không hợp lệ"),
  body("pointsUsed").optional().isFloat({ min: 0 }).withMessage("Số điểm dùng không hợp lệ"),
  body("discountUSD").optional().isFloat({ min: 0 }).withMessage("Giảm giá quy đổi (USD) không hợp lệ"),

  body("status").optional().isIn(Object.values(ORDER_STATUS)).withMessage(`Trạng thái đơn phải là: ${Object.values(ORDER_STATUS).join(", ")}`),
  body("deliveryStatus")
    .optional()
    .isIn(Object.values(DELIVERY_STATUS))
    .withMessage(`Trạng thái giao hàng phải là: ${Object.values(DELIVERY_STATUS).join(", ")}`),

  body("salespersonId").optional().isMongoId().withMessage("salespersonId không hợp lệ"),

  body("notes").optional().trim(),
  body("images").optional().isArray().withMessage("images phải là mảng URL"),
  body("images.*").optional().isURL({ require_tld: false }).withMessage("Mỗi ảnh phải là URL hợp lệ"),
];

// status/deliveryStatus KHÔNG có ở đây — đổi qua updateStatusValidator /
// updateDeliveryStatusValidator bên dưới để luôn ghi lại statusHistory.
const updateOrderValidator = [
  body("deliveryDate").optional().isISO8601().withMessage("Ngày giao không hợp lệ"),
  body("source").optional().trim(),

  body("customer.name").optional().trim().notEmpty().withMessage("Tên khách hàng không được để trống"),
  body("customer.phone").optional().trim(),
  body("customer.note").optional().trim(),
  body("customer.customerId").optional().isMongoId().withMessage("customerId không hợp lệ"),

  body("items").optional().isArray().withMessage("items phải là mảng"),
  body("items.*.productName").optional().trim().notEmpty().withMessage("Tên sản phẩm không được để trống"),
  body("items.*.quantity").optional().isFloat({ min: 1 }).withMessage("Số lượng phải lớn hơn 0"),
  body("items.*.unitPrice").optional().isFloat({ min: 0 }).withMessage("Đơn giá không được âm"),

  body("summary.subtotal").optional().isFloat({ min: 0 }),
  body("summary.shipping").optional().isFloat({ min: 0 }),
  body("summary.totalUSD").optional().isFloat({ min: 0 }).withMessage("Số tiền (USD) không hợp lệ"),
  body("summary.exchangeRate").optional().isFloat({ min: 0 }).withMessage("Tỉ giá không hợp lệ"),

  body("commissionPercent")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("% hoa hồng phải từ 0 đến 100"),
  body("pointsUsed").optional().isFloat({ min: 0 }).withMessage("Số điểm dùng không hợp lệ"),
  body("discountUSD").optional().isFloat({ min: 0 }).withMessage("Giảm giá quy đổi (USD) không hợp lệ"),

  body("notes").optional().trim(),
  body("images").optional().isArray(),
  body("images.*").optional().isURL({ require_tld: false }),
];

const updateStatusValidator = [
  body("status")
    .isIn(Object.values(ORDER_STATUS))
    .withMessage(`Trạng thái đơn phải là: ${Object.values(ORDER_STATUS).join(", ")}`),
];

const updateDeliveryStatusValidator = [
  body("deliveryStatus")
    .isIn(Object.values(DELIVERY_STATUS))
    .withMessage(`Trạng thái giao hàng phải là: ${Object.values(DELIVERY_STATUS).join(", ")}`),
];

const updatePaymentValidator = [
  body("paidAmount").isFloat({ min: 0 }).withMessage("Số tiền đã thanh toán không hợp lệ"),
];

module.exports = {
  createOrderValidator,
  updateOrderValidator,
  updateStatusValidator,
  updateDeliveryStatusValidator,
  updatePaymentValidator,
};
