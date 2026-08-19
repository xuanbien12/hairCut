# Salary — Bảng lương (Payroll)

Xem quy ước chung (base URL, format response, mã lỗi) tại [README.md](./README.md).

Mỗi bản ghi bảng lương gắn với **1 user** cho **1 tháng/năm** cụ thể (không trùng lặp). `netSalary` (thực lãnh) không lưu trong DB — server luôn tính lại từ `baseSalary + commission + bonus - deduction` trước khi trả về.

`baseSalary` và `commission` **không nhập tay khi tạo bảng lương** — server tự lấy:

- `baseSalary`: lấy từ [cấu hình lương theo tháng](./salary-config.md) của user đó (ưu tiên đúng tháng/năm, không có thì lấy cấu hình gần nhất trước đó, cuối cùng fallback `User.baseSalary`).
- `commission`: tự tính = tổng `commission` của các đơn hàng **completed** trong tháng đó (`salesperson.staffId` = user, lọc theo `createdAt`).

Cả 2 giá trị đều **đóng băng lúc tạo bảng lương** — sau đó sửa cấu hình lương hoặc sửa đơn hàng không làm thay đổi các bảng lương đã tạo trước đó (xem [salary-config.md](./salary-config.md) để hiểu vì sao tăng lương giữa năm không ảnh hưởng lương các tháng cũ).

## Mục lục

1. [Xem bảng lương của tôi](#1-xem-bảng-lương-của-tôi--get-payrollsme)
2. [Tổng quan lương theo tháng (kèm đơn hàng)](#2-tổng-quan-lương-theo-tháng-kèm-đơn-hàng--get-payrollsmeoverview)
3. [Tổng quan lương theo năm (kèm biểu đồ)](#3-tổng-quan-lương-theo-năm-kèm-biểu-đồ--get-payrollsmeyearly-overview)
4. [Quản lý bảng lương (admin)](#4-quản-lý-bảng-lương-dành-cho-admin)

---

## 1. Xem bảng lương của tôi — `GET /payrolls/me`

Header bắt buộc: `Authorization: Bearer <accessToken>`. Áp dụng cho mọi role đã đăng nhập — chỉ trả về bảng lương của **chính người gọi**, không xem được của người khác qua endpoint này.

Hỗ trợ phân trang qua query string:

| Query param | Mô tả                                            |
| ----------- | ------------------------------------------------- |
| `page`      | Trang hiện tại, mặc định `1`                      |
| `limit`     | Số item mỗi trang, mặc định `20`, tối đa `100`    |
| `month`     | Lọc theo tháng (`1`–`12`)                          |
| `year`      | Lọc theo năm                                       |

Ví dụ: `GET /payrolls/me?year=2026&page=1&limit=12`

**Response 200:**

```json
{
  "success": true,
  "message": "Lấy bảng lương của tôi thành công",
  "data": {
    "items": [
      {
        "id": "6a8404ba7ec2fa850b25f17e",
        "user": { "id": "...", "username": "nhanvien01", "fullName": "Nhân Viên 01" },
        "month": 7,
        "year": 2026,
        "baseSalary": 8000000,
        "commission": 1200000,
        "bonus": 500000,
        "deduction": 100000,
        "netSalary": 9600000,
        "note": "Thưởng doanh số tháng 7",
        "isPaid": true,
        "paidAt": "2026-08-01T02:00:00.000Z",
        "createdAt": "...",
        "updatedAt": "..."
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
}
```

**Lỗi thường gặp:** `401` chưa đăng nhập/token hết hạn.

---

## 2. Tổng quan lương theo tháng (kèm đơn hàng) — `GET /payrolls/me/overview`

Dùng cho màn "click vào 1 tháng trong bảng lương → xem chi tiết". Header bắt buộc: `Authorization: Bearer <accessToken>`. Chỉ trả dữ liệu của chính người gọi (khớp `salesperson.staffId` trên đơn hàng).

Query bắt buộc: `month` (1–12), `year`.

Ví dụ: `GET /payrolls/me/overview?month=7&year=2026`

Số liệu tổng hợp (`overview`) và danh sách `orders` **chỉ tính đơn hàng có `status = "completed"`** trong tháng đó — khớp quy ước đã dùng ở các báo cáo doanh thu admin (`getRevenueSummary`, `getRevenueByMonth`, `getRevenueBySalesperson`). Lọc theo `createdAt` (ngày tạo đơn), không phải `deliveryDate`.

**Response 200:**

```json
{
  "success": true,
  "message": "Lấy tổng quan lương tháng thành công",
  "data": {
    "payroll": {
      "id": "...",
      "month": 7,
      "year": 2026,
      "baseSalary": 8000000,
      "commission": 1200000,
      "bonus": 500000,
      "deduction": 100000,
      "netSalary": 9600000,
      "note": "Thưởng doanh số tháng 7",
      "isPaid": true,
      "paidAt": "2026-08-01T02:00:00.000Z",
      "createdAt": "...",
      "updatedAt": "..."
    },
    "overview": {
      "baseSalary": 8000000,
      "netSalary": 9600000,
      "totalOrders": 12,
      "totalCustomers": 9,
      "totalOrderValue": 45000000,
      "totalOrderValueUSD": 1800,
      "totalCommission": 1200000
    },
    "orders": [
      {
        "id": "...",
        "orderId": "ORD-0001",
        "customer": { "customerId": "", "name": "Nguyễn Thị B", "phone": "0900000000" },
        "summary": { "totalVND": 3500000, "totalUSD": 140 },
        "commission": 100000,
        "status": "completed",
        "createdAt": "..."
      }
    ]
  }
}
```

`payroll` là `null` nếu admin chưa tạo bảng lương cho tháng đó — `overview`/`orders` vẫn trả bình thường (dựa hoàn toàn vào đơn hàng). Khi đó `overview.baseSalary` **không phải `0`** — vẫn lấy theo cấu hình lương hiện hành của user (giống hệt logic sẽ dùng lúc admin tạo bảng lương thật, xem [salary-config.md](./salary-config.md)), và `overview.netSalary` = `baseSalary` (ước tính) + `totalCommission` (sống, chưa có thưởng/khấu trừ vì bảng lương chưa được chốt).

**Lỗi thường gặp:** `400` thiếu/sai `month`/`year` · `401` chưa đăng nhập.

---

## 3. Tổng quan lương theo năm (kèm biểu đồ) — `GET /payrolls/me/yearly-overview`

Dùng cho trang "Tiền lương": khối thống kê tổng năm + biểu đồ theo tháng + xác định tháng lương cao/thấp nhất. Header bắt buộc: `Authorization: Bearer <accessToken>`. Chỉ trả dữ liệu của chính người gọi.

Query bắt buộc: `year`.

Ví dụ: `GET /payrolls/me/yearly-overview?year=2026`

Trả về đủ 12 tháng (`months`, tháng 1→12). `totalOrders`/`totalOrderValueVND`/`totalOrderValueUSD`/`totalCommission` **luôn tính từ đơn hàng completed thật**, độc lập với việc admin đã tạo bảng lương hay chưa. Tháng nào chưa có bảng lương (`hasPayroll: false`) thì `baseSalary` lấy theo **cấu hình lương hiện hành** (không phải `0` — giống hệt mục 2), `netSalary` = `baseSalary` (ước tính) + `totalCommission` (sống), `isPaid: false`. `summary.highestMonth`/`lowestMonth` chỉ xét trong số các tháng **đã có bảng lương thật** (`hasPayroll: true`, số liệu đã chốt) — `null` nếu năm đó chưa có bảng lương nào, kể cả khi các tháng đó đã có ước tính `baseSalary`/`netSalary` > 0.

**Response 200:**

```json
{
  "success": true,
  "message": "Lấy tổng quan lương theo năm thành công",
  "data": {
    "year": 2026,
    "months": [
      {
        "month": 1,
        "hasPayroll": true,
        "baseSalary": 8000000,
        "netSalary": 9600000,
        "isPaid": true,
        "totalOrders": 12,
        "totalOrderValueVND": 45000000,
        "totalOrderValueUSD": 1800,
        "totalCommission": 1200000
      }
    ],
    "summary": {
      "totalBaseSalary": 96000000,
      "totalNetSalary": 115200000,
      "totalCommission": 14400000,
      "totalOrders": 144,
      "totalOrderValueVND": 540000000,
      "totalOrderValueUSD": 21600,
      "highestMonth": { "month": 7, "netSalary": 9800000 },
      "lowestMonth": { "month": 2, "netSalary": 8900000 }
    }
  }
}
```

**Lỗi thường gặp:** `400` thiếu/sai `year` · `401` chưa đăng nhập.

---

## 4. Quản lý bảng lương (dành cho admin)

Tất cả endpoint dưới đây yêu cầu `Authorization: Bearer <accessToken>` của tài khoản có `role = "admin"` — nếu không sẽ nhận `403`.

### 4.1. Danh sách bảng lương — `GET /payrolls`

Query param giống mục 1, cộng thêm `userId` để lọc theo 1 nhân viên cụ thể:

| Query param | Mô tả                                          |
| ----------- | ------------------------------------------------ |
| `page`      | Trang hiện tại, mặc định `1`                     |
| `limit`     | Số item mỗi trang, mặc định `20`, tối đa `100`   |
| `userId`    | Lọc theo ID người dùng                           |
| `month`     | Lọc theo tháng (`1`–`12`)                         |
| `year`      | Lọc theo năm                                      |

**Response 200:** cùng dạng mục 1 (`items` + `pagination`), nhưng không giới hạn theo user gọi request.

### 4.2. Xem chi tiết 1 bảng lương — `GET /payrolls/:id`

**Response 200:** object payroll (cùng dạng mục 1, `data` không bọc trong `items`). **Lỗi:** `400` `:id` không hợp lệ · `404` không tìm thấy bảng lương.

### 4.3. Tạo bảng lương — `POST /payrolls`

**Không gửi `baseSalary`/`commission`** — server tự lấy/tính (xem giải thích ở đầu file). Nên cấu hình lương tháng đó qua [`POST /salary-configs`](./salary-config.md#2-tạo--cập-nhật-1-cấu-hình--post-salary-configs) trước khi tạo bảng lương, để `baseSalary` snapshot đúng ý.

**Body:**

```json
{
  "user": "6a8404ba7ec2fa850b25f17e",
  "month": 7,
  "year": 2026,
  "bonus": 500000,
  "deduction": 100000,
  "note": "Thưởng doanh số tháng 7",
  "isPaid": false
}
```

| Field        | Bắt buộc | Ràng buộc                              |
| ------------ | -------- | --------------------------------------- |
| `user`       | ✅       | ObjectId hợp lệ, phải tồn tại           |
| `month`      | ✅       | số nguyên `1`–`12`                      |
| `year`       | ✅       | số nguyên `2000`–`2100`                 |
| `bonus`      | ❌       | số, không âm, mặc định `0`              |
| `deduction`  | ❌       | số, không âm, mặc định `0`              |
| `note`       | ❌       | tối đa 500 ký tự                        |
| `isPaid`     | ❌       | mặc định `false`; nếu `true` thì server tự set `paidAt = thời điểm tạo` |

**Response 201:** object payroll vừa tạo (`baseSalary`/`commission` đã được server điền tự động). **Lỗi:** `400` sai định dạng · `404` không tìm thấy `user` · `409` user này đã có bảng lương cho tháng/năm đó.

### 4.4. Cập nhật bảng lương — `PATCH /payrolls/:id`

Chỉ sửa được số liệu và trạng thái trả lương — **không sửa được `user`/`month`/`year`/`baseSalary`/`commission`** sau khi tạo (2 field này là snapshot; tạo bản ghi mới nếu nhập sai kỳ lương hoặc cấu hình lương sai từ đầu).

**Body** (mọi field optional):

```json
{
  "bonus": 700000,
  "isPaid": true
}
```

| Field        | Ràng buộc                                                                 |
| ------------ | --------------------------------------------------------------------------- |
| `bonus`      | số, không âm                                                                 |
| `deduction`  | số, không âm                                                                 |
| `note`       | tối đa 500 ký tự                                                             |
| `isPaid`     | set `true` → server tự set `paidAt = thời điểm cập nhật` (nếu chưa gửi `paidAt`); set `false` → server tự xóa `paidAt` |
| `paidAt`     | ngày ISO 8601 hợp lệ, dùng khi muốn ghi đè thời điểm trả lương cụ thể       |

**Response 200:** object payroll đã cập nhật. **Lỗi:** `400` sai định dạng hoặc `:id` không hợp lệ · `404` không tìm thấy bảng lương.

### 4.5. Xóa bảng lương — `DELETE /payrolls/:id`

**Response 200:**

```json
{ "success": true, "message": "Xóa bảng lương thành công", "data": null }
```

**Lỗi:** `400` `:id` không hợp lệ · `404` không tìm thấy bảng lương.
