const userRepository = require("../repositories/user.repository");
const ApiError = require("../utils/ApiError");
const { hashPassword, comparePassword } = require("../utils/password");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require("../utils/jwt");
const { ROLES } = require("../constants/roles");

function issueTokens(user) {
  const payload = { id: user._id, role: user.role };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

class AuthService {
  async register({ username, fullName, email, password, avatar }) {
    const existing = await userRepository.existsByEmailOrUsername(email, username);
    if (existing) {
      throw ApiError.conflict("Tên đăng nhập hoặc email đã được sử dụng");
    }

    const hashedPassword = await hashPassword(password);

    const user = await userRepository.create({
      username,
      fullName,
      email,
      avatar,
      password: hashedPassword,
      role: ROLES.USER,
    });

    return { user: user.toSafeObject(), ...issueTokens(user) };
  }

  async login({ identifier, password }) {
    // username/email luôn được lưu lowercase (xem user.model.js) nên phải
    // chuẩn hóa identifier trước khi so khớp, nếu không tài khoản có chữ hoa
    // sẽ báo sai mật khẩu dù nhập đúng.
    const user = await userRepository.findByEmailOrUsernameWithPassword(identifier.toLowerCase());
    if (!user) {
      throw ApiError.unauthorized("Tài khoản hoặc mật khẩu không đúng");
    }

    if (!user.isActive) {
      throw ApiError.forbidden("Tài khoản đã bị khóa");
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      throw ApiError.unauthorized("Tài khoản hoặc mật khẩu không đúng");
    }

    return { user: user.toSafeObject(), ...issueTokens(user) };
  }

  async refreshAccessToken(refreshToken) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (err) {
      throw ApiError.unauthorized("Refresh token không hợp lệ hoặc đã hết hạn");
    }

    const user = await userRepository.findById(payload.id);
    if (!user || !user.isActive) {
      throw ApiError.unauthorized("Tài khoản không còn hiệu lực");
    }

    const accessToken = signAccessToken({ id: user._id, role: user.role });
    return { accessToken };
  }

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw ApiError.notFound("Không tìm thấy người dùng");
    }
    return user.toSafeObject();
  }
}

module.exports = new AuthService();
