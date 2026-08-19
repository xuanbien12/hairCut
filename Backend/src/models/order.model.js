const mongoose = require("mongoose");
const { ORDER_STATUS, DELIVERY_STATUS } = require("../constants/order");

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, trim: true },
    productName: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

// Lịch sử đổi trạng thái — 1 bản ghi mỗi lần status/deliveryStatus thay đổi
// qua API chuyên dụng (xem updateStatus/updateDeliveryStatus ở order.service.js).
const statusHistoryEntrySchema = new mongoose.Schema(
  {
    field: { type: String, enum: ["status", "deliveryStatus"], required: true },
    value: { type: String, required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: {
      staffId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      name: { type: String, trim: true },
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    // 1. Mã đơn — tự sinh dạng ORD-0001 nếu không truyền lên
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // 2. Ngày giao (ngày tạo đơn dùng luôn createdAt của timestamps)
    deliveryDate: { type: Date },

    // 3. Nhân viên bán hàng — tham chiếu tài khoản thật trong User
    salesperson: {
      staffId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      name: { type: String, required: true, trim: true },
    },

    // 4. Khách hàng — customerId luôn được gán (chọn khách có sẵn hoặc tự
    // tạo khách mới khi tạo đơn, xem resolveCustomer() ở order.service.js).
    // name/phone lưu nhúng lại (snapshot tại thời điểm đặt đơn) để không cần
    // join khi hiển thị và giữ nguyên lịch sử nếu khách đổi tên/SĐT sau này.
    customer: {
      customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
      name: { type: String, required: true, trim: true },
      phone: { type: String, trim: true },
      note: { type: String, trim: true },
    },

    // Nguồn khách — kênh dẫn khách cho đơn này (Facebook, Zalo, giới thiệu...)
    source: { type: String, trim: true },

    // 5. Chi tiết sản phẩm (tùy chọn — có thể tạo đơn chỉ ghi tổng tiền, không liệt kê từng sản phẩm)
    items: {
      type: [orderItemSchema],
      default: [],
    },

    // 6. Tổng tiền — nhập 1 số tiền (USD) + 1 tỉ giá riêng cho đơn này (mỗi
    // khu vực bán tỉ giá khác nhau). totalVND KHÔNG nhận trực tiếp từ client,
    // luôn tự tính = totalUSD * exchangeRate (xem pre("save") bên dưới +
    // updateOrder ở order.service.js), dùng để tính công nợ/lương.
    // shipping tính bằng USD (giống totalUSD) — quy đổi sang VNĐ theo
    // exchangeRate của chính đơn khi cần (tính hoa hồng).
    summary: {
      subtotal: { type: Number, default: 0, min: 0 },
      shipping: { type: Number, default: 0, min: 0 },
      totalUSD: { type: Number, default: 0, min: 0 },
      exchangeRate: { type: Number, default: 0, min: 0 },
      totalVND: { type: Number, default: 0, min: 0 },
    },

    // Hoa hồng của nhân viên bán hàng cho đơn này — phục vụ tính lương sau này.
    // % nhập tay (mỗi đơn có thể khác nhau), commission (VNĐ) luôn tự tính =
    // (summary.totalVND - summary.shipping * summary.exchangeRate) *
    // commissionPercent / 100 — không nhận trực tiếp từ client (xem
    // pre("save") bên dưới + updateOrder ở order.service.js).
    commissionPercent: { type: Number, default: 0, min: 0, max: 100 },
    commission: { type: Number, default: 0, min: 0 },

    // 7. Trạng thái đơn hàng — đơn mới tạo bỏ qua "pending", vào thẳng
    // "processing" (xem createOrder() ở order.service.js).
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PROCESSING,
    },

    // 8. Trạng thái giao hàng
    deliveryStatus: {
      type: String,
      enum: Object.values(DELIVERY_STATUS),
      default: DELIVERY_STATUS.PENDING,
    },

    // 9. Công nợ — paidAmount tính bằng USD (giống totalUSD), balance tự quy
    // đổi ra VNĐ = totalVND - paidAmount * exchangeRate (đơn vị lương/công
    // nợ mặc định là VNĐ).
    paidAmount: { type: Number, default: 0, min: 0 },
    balance: { type: Number, default: 0 },

    notes: { type: String, trim: true },
    images: { type: [String], default: [] },

    // Số điểm tích lũy đã cộng cho khách hàng do đơn này ở trạng thái
    // "completed" — lưu lại đúng số điểm đã cộng (không tính lại từ
    // summary.totalUSD hiện tại) để trừ chính xác khi đơn rời khỏi
    // "completed", kể cả nếu totalUSD có bị sửa sau đó (xem updateStatus()
    // ở order.service.js).
    pointsAwarded: { type: Number, default: 0 },

    // Số điểm khách DÙNG để giảm giá đơn này (khác pointsAwarded ở trên —
    // pointsAwarded là điểm CỘNG khi đơn hoàn thành). Trừ vào customer.points
    // NGAY khi đơn được tạo/sửa (không đợi completed, giống áp mã giảm giá),
    // hoàn lại nếu đơn bị xóa hoặc sửa giảm/bỏ số điểm dùng (xem
    // order.service.js). CHỈ lưu lại để tra cứu — KHÔNG can thiệp vào
    // balance/commission của đơn (khác với cách paidAmount/shipping ảnh
    // hưởng các số liệu đó).
    pointsUsed: { type: Number, default: 0, min: 0 },

    // Số tiền giảm giá (USD) nhân viên tự nhập tay khi dùng điểm — độc lập
    // với pointsUsed (không tự quy đổi theo tỉ lệ điểm/USD nào), chỉ lưu lại
    // để tra cứu. Không ảnh hưởng balance/commission của đơn.
    discountUSD: { type: Number, default: 0, min: 0 },

    statusHistory: { type: [statusHistoryEntrySchema], default: [] },
  },
  { timestamps: true }
);

orderSchema.index({ "customer.customerId": 1 });
orderSchema.index({ "salesperson.staffId": 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ deliveryStatus: 1 });

// Chỉ áp dụng khi tạo mới qua Model.create()/doc.save() — khi cập nhật qua
// findByIdAndUpdate, totalVND/balance/commission được tính tường minh ở
// service layer (xem order.service.js).
orderSchema.pre("save", function computeDerivedFields() {
  const exchangeRate = this.summary?.exchangeRate || 0;
  if (this.summary) {
    this.summary.totalVND = (this.summary.totalUSD || 0) * exchangeRate;
  }
  const shippingVND = (this.summary?.shipping || 0) * exchangeRate;
  this.balance = (this.summary?.totalVND || 0) - (this.paidAmount || 0) * exchangeRate;
  this.commission = (((this.summary?.totalVND || 0) - shippingVND) * (this.commissionPercent || 0)) / 100;
});

orderSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject({ versionKey: false });
  obj.id = obj._id;
  delete obj._id;
  return obj;
};

module.exports = mongoose.model("Order", orderSchema);
