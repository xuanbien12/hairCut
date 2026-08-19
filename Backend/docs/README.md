# Tài liệu API — Backend

Tài liệu tích hợp cho frontend, chia theo từng **domain nghiệp vụ** (không chia theo từng endpoint riêng lẻ). Đọc file này trước để nắm quy ước chung, sau đó vào file domain tương ứng.

## Danh sách tài liệu

| File | Domain | Nội dung |
|---|---|---|
| [account.md](./account.md) | Account | Đăng ký, đăng nhập, refresh token, hồ sơ cá nhân, quản lý người dùng (admin) |
| [order.md](./order.md) | Order | Tạo/sửa/xóa đơn hàng, cập nhật giao hàng & thanh toán, báo cáo doanh thu/hoa hồng |

Các domain nghiệp vụ tiếp theo (khi được xây dựng) sẽ thêm file tương ứng vào bảng này, ví dụ `product.md` (sản phẩm), `payroll.md` (bảng lương)...

## 1. Base URL

```
http://localhost:5000/api
```

Đổi theo domain thật khi deploy (đọc từ biến môi trường phía frontend, ví dụ `VITE_API_URL`).

## 2. Format response chung

**Thành công:**

```json
{
  "success": true,
  "message": "Mô tả kết quả",
  "data": { }
}
```

**Lỗi:**

```json
{
  "success": false,
  "message": "Mô tả lỗi",
  "errors": [
    { "field": "email", "message": "Email không hợp lệ" }
  ]
}
```

`errors` là mảng chi tiết lỗi validate theo từng field — dùng để hiển thị lỗi ngay dưới ô input tương ứng. Với lỗi không phải do validate (401, 403, 404, 409, 500...), `errors` là mảng rỗng, chỉ cần hiển thị `message`.

| statusCode | Ý nghĩa |
|---|---|
| 400 | Dữ liệu gửi lên không hợp lệ (xem `errors`), hoặc ID không đúng định dạng |
| 401 | Chưa đăng nhập / token sai / token hết hạn |
| 403 | Đã đăng nhập nhưng không đủ quyền (vd user thường gọi API admin) |
| 404 | Không tìm thấy dữ liệu |
| 409 | Trùng dữ liệu (username/email đã tồn tại) |

## 3. Cơ chế token

- **Access Token**: JWT, hạn dùng **30 phút**. Dùng để gọi các API cần đăng nhập, gắn vào header:
  ```
  Authorization: Bearer <accessToken>
  ```
- **Refresh Token**: JWT, hạn dùng **7 ngày**. Chỉ dùng cho endpoint làm mới token, không gửi kèm các API thông thường.

**Gợi ý lưu trên frontend:**
- `accessToken`: lưu ở bộ nhớ (state/context) hoặc `sessionStorage`.
- `refreshToken`: lưu ở `localStorage` để duy trì đăng nhập qua các lần load lại trang.
- Khi gọi API nhận `401` (access token hết hạn) → gọi endpoint refresh bằng refresh token đang lưu → nếu thành công, lưu access token mới rồi gọi lại request cũ; nếu refresh cũng lỗi → hết phiên, logout, chuyển về trang đăng nhập. Xem ví dụ code đầy đủ (helper `apiFetch`) trong [account.md § 7](./account.md#7-helper-dùng-chung-cho-frontend-apifetch).

## 4. Vai trò (role) & phân quyền

`role` trong object user chỉ nhận `"admin"` hoặc `"user"`. Không có API nào cho phép người dùng tự đặt role của mình — chỉ admin mới đổi được role của người khác (xem [account.md § 6](./account.md#6-quản-lý-người-dùng-dành-cho-admin)). Frontend dựa vào `role` để ẩn/hiện menu quản trị, nhưng đây chỉ là UX — backend luôn tự chặn ở tầng API (trả `403`) nên không cần lo bị bypass.

## 5. Tài khoản admin mặc định

Server tự kiểm tra và tạo tài khoản admin mỗi khi khởi động (`server.js` gọi `ensureAdminAccount()` sau khi kết nối DB) — nếu username đó đã tồn tại thì bỏ qua, nên không tạo trùng và không cần chạy tay.

Thông tin mặc định (đổi được qua biến môi trường `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_FULLNAME` — xem `.env.example`):

```
username: admin
password: Bien2001
```

⚠️ Khi deploy production, luôn đặt `ADMIN_PASSWORD` (và nên đổi `ADMIN_USERNAME`) qua biến môi trường trên server thay vì dùng giá trị mặc định.

Vẫn có thể chạy tay bằng `pnpm run seed:admin` trong thư mục `Backend` nếu cần (ví dụ tạo admin mà không khởi động cả server).
