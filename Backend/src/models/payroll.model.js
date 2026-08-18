const mongoose = require("mongoose");

const payrollSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true, min: 2000, max: 2100 },
    baseSalary: { type: Number, required: true, min: 0 },
    // Tổng hoa hồng từ các đơn hàng completed trong tháng đó — tính tự động
    // và đóng băng lúc tạo bảng lương (payroll.service#createPayroll), không
    // đổi theo nếu đơn hàng sau đó bị sửa/thêm mới.
    commission: { type: Number, default: 0, min: 0 },
    bonus: { type: Number, default: 0, min: 0 },
    deduction: { type: Number, default: 0, min: 0 },
    note: { type: String, trim: true },
    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Mỗi user chỉ có 1 bảng lương cho 1 tháng/năm.
payrollSchema.index({ user: 1, month: 1, year: 1 }, { unique: true });
payrollSchema.index({ year: -1, month: -1 });

payrollSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject({ versionKey: false });
  obj.id = obj._id;
  delete obj._id;
  obj.netSalary =
    (obj.baseSalary || 0) + (obj.commission || 0) + (obj.bonus || 0) - (obj.deduction || 0);

  if (obj.user && obj.user.username) {
    obj.user = {
      id: obj.user._id,
      username: obj.user.username,
      fullName: obj.user.fullName,
    };
  } else if (obj.user) {
    obj.user = String(obj.user);
  }

  return obj;
};

module.exports = mongoose.model("Payroll", payrollSchema);
