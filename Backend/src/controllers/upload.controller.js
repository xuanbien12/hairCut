const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest("Vui lòng chọn 1 file ảnh");
  }
  const url = req.file.path;
  const publicId = req.file.filename;
  res.status(201).json(new ApiResponse(201, "Tải ảnh lên thành công", { url, publicId }));
});

module.exports = { uploadImage };
