const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/user.model");
const { ROLES } = require("../constants/roles");

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Bien2001";
const ADMIN_FULLNAME = "Admin";
const ADMIN_EMAIL = "admin@bantoc.local";

async function seedAdmin() {
  await connectDB();

  const existing = await User.findOne({ username: ADMIN_USERNAME });
  if (existing) {
    console.log(`Tài khoản admin "${ADMIN_USERNAME}" đã tồn tại, bỏ qua.`);
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

  await User.create({
    username: ADMIN_USERNAME,
    fullName: ADMIN_FULLNAME,
    email: ADMIN_EMAIL,
    password: hashedPassword,
    role: ROLES.ADMIN,
  });

  console.log(`Đã tạo tài khoản admin: ${ADMIN_USERNAME} / ${ADMIN_PASSWORD}`);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error("Lỗi khi tạo tài khoản admin:", err.message);
  process.exit(1);
});
