const ApiError = require("../utils/ApiError");

function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Không tìm thấy route: ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  let { statusCode, message, errors } = err;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Dữ liệu không hợp lệ";
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Dữ liệu đã tồn tại";
    errors = Object.keys(err.keyValue || {}).map((field) => ({ field, message: `${field} đã được sử dụng` }));
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "ID không hợp lệ";
  } else if (err.name === "MulterError") {
    statusCode = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "File quá lớn (tối đa 5MB)" : err.message;
  }

  statusCode = statusCode || 500;
  message = message || "Lỗi máy chủ nội bộ";

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: errors || [],
  });
}

module.exports = { notFoundHandler, errorHandler };
