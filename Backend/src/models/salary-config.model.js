const mongoose = require("mongoose");

// Lương cơ bản admin cấu hình trước cho 1 user trong 1 tháng/năm cụ thể.
// Đây là nguồn để payroll.service lấy baseSalary khi tạo bảng lương — bảng
// lương đã tạo thì đóng băng baseSalary riêng, sửa config ở đây không ảnh
// hưởng ngược lại các bảng lương cũ.
const salaryConfigSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true, min: 2000, max: 2100 },
    baseSalary: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

salaryConfigSchema.index({ user: 1, month: 1, year: 1 }, { unique: true });

salaryConfigSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject({ versionKey: false });
  obj.id = obj._id;
  delete obj._id;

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

module.exports = mongoose.model("SalaryConfig", salaryConfigSchema);
