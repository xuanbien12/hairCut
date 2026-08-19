const userRepository = require("../repositories/user.repository");
const ApiError = require("../utils/ApiError");
const { hashPassword, comparePassword } = require("../utils/password");
const { ROLES } = require("../constants/roles");
const pick = require("../utils/pick");

const ADMIN_EDITABLE_FIELDS = ["username", "fullName", "email", "avatar", "role", "isActive", "baseSalary"];
const SELF_EDITABLE_FIELDS = ["username", "fullName", "email", "avatar", "baseSalary"];

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

class UserService {
  async listUsers(query = {}) {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);

    const filters = { page, limit };
    if (query.search) filters.search = query.search;
    if (query.role) filters.role = query.role;
    if (query.isActive !== undefined) filters.isActive = query.isActive === "true";

    const { users, total } = await userRepository.findPaginated(filters);

    return {
      items: users.map((u) => u.toSafeObject()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    };
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw ApiError.notFound("Không tìm thấy người dùng");
    }
    return user.toSafeObject();
  }

  async createUser({ username, fullName, email, password, avatar, role, baseSalary }) {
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
      baseSalary,
      password: hashedPassword,
      role: role || ROLES.USER,
    });

    return user.toSafeObject();
  }

  async updateUserByAdmin(id, payload) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw ApiError.notFound("Không tìm thấy người dùng");
    }

    const updateData = pick(payload, ADMIN_EDITABLE_FIELDS);

    if (updateData.email || updateData.username) {
      const conflict = await userRepository.existsByEmailOrUsername(
        updateData.email || user.email,
        updateData.username || user.username,
        id
      );
      if (conflict) {
        throw ApiError.conflict("Tên đăng nhập hoặc email đã được sử dụng");
      }
    }

    if (payload.password) {
      updateData.password = await hashPassword(payload.password);
    }

    const updated = await userRepository.updateById(id, updateData);
    return updated.toSafeObject();
  }

  async updateOwnProfile(userId, payload) {
    const updateData = pick(payload, SELF_EDITABLE_FIELDS);

    if (updateData.email || updateData.username) {
      const user = await userRepository.findById(userId);
      const conflict = await userRepository.existsByEmailOrUsername(
        updateData.email || user.email,
        updateData.username || user.username,
        userId
      );
      if (conflict) {
        throw ApiError.conflict("Tên đăng nhập hoặc email đã được sử dụng");
      }
    }

    const updated = await userRepository.updateById(userId, updateData);
    if (!updated) {
      throw ApiError.notFound("Không tìm thấy người dùng");
    }
    return updated.toSafeObject();
  }

  async changeOwnPassword(userId, currentPassword, newPassword) {
    const user = await userRepository.findByIdWithPassword(userId);
    if (!user) {
      throw ApiError.notFound("Không tìm thấy người dùng");
    }

    const isMatch = await comparePassword(currentPassword, user.password);
    if (!isMatch) {
      throw ApiError.badRequest("Mật khẩu hiện tại không đúng");
    }

    const hashedPassword = await hashPassword(newPassword);
    await userRepository.updateById(userId, { password: hashedPassword });
  }

  async deleteUser(id) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw ApiError.notFound("Không tìm thấy người dùng");
    }
    await userRepository.deleteById(id);
  }
}

module.exports = new UserService();
