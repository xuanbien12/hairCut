const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, trim: true },
    // Nguồn khách (Facebook, Zalo, giới thiệu...) — lấy từ đơn hàng gần nhất
    // lúc tạo/gán khách (xem resolveCustomer() ở order.service.js).
    source: { type: String, trim: true },
    // Điểm tích lũy — cộng = tổng tiền (USD) của đơn khi đơn chuyển sang
    // "completed", trừ lại đúng số điểm đó nếu đơn rời khỏi "completed"
    // (xem updateStatus() ở order.service.js).
    points: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

customerSchema.index({ name: 1 });
customerSchema.index({ phone: 1 });

customerSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject({ versionKey: false });
  obj.id = obj._id;
  delete obj._id;
  return obj;
};

module.exports = mongoose.model("Customer", customerSchema);
