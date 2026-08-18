const ORDER_STATUS = Object.freeze({
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
});

const DELIVERY_STATUS = Object.freeze({
  PENDING: "pending",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  FAILED: "failed",
});

module.exports = { ORDER_STATUS, DELIVERY_STATUS };
