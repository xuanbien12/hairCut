# Salary Config — Cấu hình lương cơ bản theo tháng

Xem quy ước chung (base URL, format response, mã lỗi) tại [README.md](./README.md).

Đây là nơi admin **cấu hình trước** lương cơ bản của từng nhân viên cho từng tháng/năm cụ thể — trước khi bảng lương ([salary.md](./salary.md)) của tháng đó được tạo. Khi tạo bảng lương, `baseSalary` được lấy (snapshot) từ đây; sửa cấu hình sau đó **không** làm thay đổi các bảng lương đã tạo trước.

Ví dụ: nhân viên đang nhận lương cơ bản 8.000.000đ. Tháng 8 công ty tăng lương lên 10.000.000đ — admin chỉ cần tạo cấu hình mới cho tháng 8 (hoặc "từ tháng 8 trở đi" bằng cách chọn nhiều tháng cùng lúc ở [mục 3](#3-cấu-hình-hàng-loạt-nhiều-tháng--post-salary-configsbulk)). Bảng lương tháng 7 tạo trước đó vẫn giữ nguyên `baseSalary = 8.000.000đ`; bảng lương tháng 8 trở đi tạo mới sẽ tự lấy `10.000.000đ`.

Tất cả endpoint trong file này yêu cầu `Authorization: Bearer <accessToken>` của tài khoản có `role = "admin"` — nếu không sẽ nhận `403`.

## Mục lục

1. [Danh sách cấu hình lương](#1-danh-sách-cấu-hình-lương--get-salary-configs)
2. [Tạo / cập nhật 1 cấu hình](#2-tạo--cập-nhật-1-cấu-hình--post-salary-configs)
3. [Cấu hình hàng loạt nhiều tháng](#3-cấu-hình-hàng-loạt-nhiều-tháng--post-salary-configsbulk)
4. [Xóa 1 cấu hình](#4-xóa-1-cấu-hình--delete-salary-configsid)

---

## 1. Danh sách cấu hình lương — `GET /salary-configs`

| Query param | Mô tả                                          |
| ----------- | ------------------------------------------------ |
| `page`      | Trang hiện tại, mặc định `1`                     |
| `limit`     | Số item mỗi trang, mặc định `20`, tối đa `100`   |
| `userId`    | Lọc theo ID người dùng                           |
| `year`      | Lọc theo năm                                      |

**Response 200:**

```json
{
  "success": true,
  "message": "Lấy danh sách cấu hình lương thành công",
  "data": {
    "items": [
      {
        "id": "6a8404ba7ec2fa850b25f17e",
        "user": { "id": "...", "username": "nhanvien01", "fullName": "Nhân Viên 01" },
        "month": 8,
        "year": 2026,
        "baseSalary": 10000000,
        "createdAt": "...",
        "updatedAt": "..."
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
}
```

---

## 2. Tạo / cập nhật 1 cấu hình — `POST /salary-configs`

Upsert theo `(user, month, year)` — nếu đã có cấu hình cho đúng tháng/năm đó thì ghi đè `baseSalary`, chưa có thì tạo mới.

**Body:**

```json
{
  "user": "6a8404ba7ec2fa850b25f17e",
  "month": 8,
  "year": 2026,
  "baseSalary": 10000000
}
```

| Field        | Bắt buộc | Ràng buộc                    |
| ------------ | -------- | ------------------------------ |
| `user`       | ✅       | ObjectId hợp lệ, phải tồn tại |
| `month`      | ✅       | số nguyên `1`–`12`             |
| `year`       | ✅       | số nguyên `2000`–`2100`        |
| `baseSalary` | ✅       | số, không âm                   |

**Response 200:** object cấu hình vừa lưu (cùng dạng mục 1). **Lỗi:** `400` sai định dạng · `404` không tìm thấy `user`.

---

## 3. Cấu hình hàng loạt nhiều tháng — `POST /salary-configs/bulk`

Dùng cho form "áp dụng 1 mức lương cho nhiều tháng cùng lúc" (vd: tăng lương từ tháng 8 đến hết năm — frontend tự liệt kê các tháng vào `periods`, server upsert từng tháng).

**Body:**

```json
{
  "user": "6a8404ba7ec2fa850b25f17e",
  "baseSalary": 10000000,
  "periods": [
    { "month": 8, "year": 2026 },
    { "month": 9, "year": 2026 },
    { "month": 10, "year": 2026 }
  ]
}
```

| Field                | Bắt buộc | Ràng buộc                         |
| -------------------- | -------- | ------------------------------------ |
| `user`               | ✅       | ObjectId hợp lệ, phải tồn tại        |
| `baseSalary`         | ✅       | số, không âm — áp dụng cho mọi tháng trong `periods` |
| `periods`            | ✅       | mảng, ít nhất 1 phần tử               |
| `periods[].month`    | ✅       | số nguyên `1`–`12`                    |
| `periods[].year`     | ✅       | số nguyên `2000`–`2100`               |

**Response 200:** mảng các cấu hình đã lưu (cùng dạng mục 1 item, không phân trang). **Lỗi:** `400` sai định dạng hoặc `periods` rỗng · `404` không tìm thấy `user`.

---

## 4. Xóa 1 cấu hình — `DELETE /salary-configs/:id`

Xóa cấu hình cho 1 tháng/năm cụ thể — không ảnh hưởng bảng lương đã tạo dựa trên cấu hình này trước đó (đã snapshot xong).

**Response 200:**

```json
{ "success": true, "message": "Xóa cấu hình lương thành công", "data": null }
```

**Lỗi:** `400` `:id` không hợp lệ · `404` không tìm thấy cấu hình lương.
