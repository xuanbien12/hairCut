const User = require("../models/user.model");
const regexEscape = require("../utils/regexEscape");

class UserRepository {
  async create(userData) {
    return User.create(userData);
  }

  async findById(id) {
    return User.findById(id);
  }

  async findByEmail(email) {
    return User.findOne({ email });
  }

  async findByUsername(username) {
    return User.findOne({ username });
  }

  async findByUsernameWithPassword(username) {
    return User.findOne({ username }).select("+password");
  }

  async findByIdWithPassword(id) {
    return User.findById(id).select("+password");
  }

  async findByEmailOrUsernameWithPassword(identifier) {
    return User.findOne({
      $or: [{ username: identifier }, { email: identifier }],
    }).select("+password");
  }

  async existsByEmailOrUsername(email, username, excludeId = null) {
    const filter = { $or: [{ email }, { username }] };
    if (excludeId) {
      filter._id = { $ne: excludeId };
    }
    return User.exists(filter);
  }

  async findAll() {
    return User.find();
  }

  async findPaginated({ page, limit, search, role, isActive }) {
    const filter = {};

    if (search) {
      const regex = new RegExp(regexEscape(search), "i");
      filter.$or = [{ username: regex }, { fullName: regex }, { email: regex }];
    }
    if (role) {
      filter.role = role;
    }
    if (isActive !== undefined) {
      filter.isActive = isActive;
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    return { users, total };
  }

  async updateById(id, updateData) {
    return User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  async deleteById(id) {
    return User.findByIdAndDelete(id);
  }
}

module.exports = new UserRepository();
