const cloudinary = require("../config/cloudinary");

// URL dạng .../upload/v169.../haircut/abc123.jpg -> public_id "haircut/abc123"
// (public_id không gồm phần mở rộng file, đúng quy ước Cloudinary).
function extractPublicId(url) {
  if (!url || typeof url !== "string") return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+(?:\?.*)?$/);
  return match ? match[1] : null;
}

/**
 * Xóa ảnh khỏi Cloudinary theo danh sách URL — dùng khi xóa đơn hàng hoặc
 * khi ảnh bị gỡ ra khỏi đơn lúc cập nhật, tránh ảnh rác tích tụ trên
 * Cloudinary. Lỗi xóa từng ảnh (VD ảnh không phải Cloudinary, đã bị xóa
 * trước đó) không được để chặn thao tác chính (xóa/sửa đơn) — chỉ bỏ qua.
 */
async function deleteImages(urls = []) {
  await Promise.all(
    urls.map(async (url) => {
      const publicId = extractPublicId(url);
      if (!publicId) return;
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch {
        // bỏ qua — không chặn thao tác chính.
      }
    })
  );
}

module.exports = { deleteImages, extractPublicId };
