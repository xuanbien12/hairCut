const ApiError = require("../utils/ApiError");

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden("Bạn không có quyền thực hiện hành động này"));
    }
    next();
  };
}

module.exports = authorize;
