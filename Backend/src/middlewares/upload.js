const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "haircut",
    allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"],
    // Cloudinary tự nén ảnh theo chất lượng cảm quan (không nén cứng theo %
    // cố định như vậy sẽ dễ vỡ ảnh) + tự chọn định dạng nhẹ nhất mà trình
    // duyệt hỗ trợ (VD trả về webp/avif) — giảm dung lượng lưu trữ mà mắt
    // thường không thấy khác biệt.
    transformation: [{ quality: "auto:good", fetch_format: "auto" }],
  },
});

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const err = new Error("Chỉ chấp nhận file ảnh (jpeg, png, webp, gif)");
    err.statusCode = 400;
    return cb(err);
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

module.exports = upload;
