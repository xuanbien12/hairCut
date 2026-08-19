const userRepository = require("../repositories/user.repository");
const { hashPassword } = require("./password");
const { ROLES } = require("../constants/roles");
const env = require("../config/env");

async function ensureAdminAccount() {
  const existing = await userRepository.findByUsername(env.adminUsername);
  if (existing) return;

  const hashedPassword = await hashPassword(env.adminPassword);

  await userRepository.create({
    username: env.adminUsername,
    fullName: env.adminFullName,
    email: env.adminEmail,
    password: hashedPassword,
    role: ROLES.ADMIN,
  });

  console.log(`[Admin] Đã tự tạo tài khoản admin: ${env.adminUsername}`);
}

module.exports = ensureAdminAccount;
