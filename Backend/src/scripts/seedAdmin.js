const connectDB = require("../config/db");
const ensureAdminAccount = require("../utils/ensureAdminAccount");

async function run() {
  await connectDB();
  await ensureAdminAccount();
  process.exit(0);
}

run().catch((err) => {
  console.error("Lỗi khi tạo tài khoản admin:", err.message);
  process.exit(1);
});
