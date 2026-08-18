# Order — Đơn hàng

Xem quy ước chung (base URL, format response, mã lỗi, token) tại [README.md](./README.md).

Tất cả endpoint trong file này yêu cầu đăng nhập (`Authorization: Bearer <accessToken>`). Endpoint nào chỉ dành cho admin sẽ ghi rõ.

**Phân quyền tổng quát:** mọi nhân viên (`user`) và `admin` đều xem/tạo/sửa được đơn hàng (kể cả đơn của người khác) — đây là công cụ vận hành dùng chung cho cả nhóm (vd giao hàng cập nhật trạng thái cho đơn người khác bán). Chỉ **xóa đơn** và **xem báo cáo doanh thu/hoa hồng** là giới hạn riêng cho `admin`.

## Mục lục

1. [Tạo đơn hàng](#1-tạo-đơn-hàng--post-orders)
2. [Danh sách đơn hàng](#2-danh-sách-đơn-hàng--get-orders)
3. [Chi tiết 1 đơn hàng](#3-chi-tiết-1-đơn-hàng--get-ordersid)
4. [Cập nhật đơn hàng](#4-cập-nhật-đơn-hàng--patch-ordersid)
5. [Cập nhật trạng thái giao hàng](#5-cập-nhật-trạng-thái-giao-hàng--patch-ordersiddelivery-status)
6. [Cập nhật thanh toán](#6-cập-nhật-thanh-toán--patch-ordersidpayment)
7. [Xóa đơn hàng (admin)](#7-xóa-đơn-hàng-admin--delete-ordersid)
8. [Đơn chưa thanh toán](#8-đơn-chưa-thanh-toán--get-ordersreportsunpaid)
9. [Báo cáo doanh thu (admin)](#9-báo-cáo-doanh-thu-admin)

---

## 1. Tạo đơn hàng — `POST /orders`

### Body

```json
{
  "customer": {
    "name": "Nguyễn Văn Khách",
    "phone": "0901234567",
    "note": "Giao buổi chiều, cần kiểm tra hàng"
  },
  "items": [
    { "productName": "Tóc nối màu nâu", "quantity": 2, "unitPrice": 500000 },
    { "productName": "Keo giữ nếp", "quantity": 1, "unitPrice": 100000 }
  ],
  "summary": {
    "discount": 50000,
    "shipping": 20000,
    "totalVND": 1070000,
    "totalUSD": 43
  },
  "commission": 100000,
  "paidAmount": 500000,
  "deliveryDate": "2026-08-20T00:00:00.000Z",
  "notes": "Khách VIP"
}
```

| Field | Bắt buộc | Ghi chú |
|---|---|---|
| `orderId` | ❌ | Nếu không truyền, backend **tự sinh** dạng `ORD-0001`, `ORD-0002`... tăng dần. |
| `customer.name` | ✅ | |
| `customer.phone`, `customer.note`, `customer.customerId` | ❌ | |
| `items` | ✅ | Mảng, tối thiểu 1 sản phẩm. |
| `items[].productName` | ✅ | |
| `items[].quantity` | ✅ | Số, tối thiểu `1`. |
| `items[].unitPrice` | ✅ | Số, ≥ 0. |
| `items[].subtotal` | — | **Không cần gửi** — backend tự tính `quantity × unitPrice`. |
| `summary.subtotal` | ❌ | Nếu không truyền, backend tự tính = tổng `subtotal` của tất cả `items`. |
| `summary.discount`, `summary.shipping` | ❌ | Mặc định `0`. |
| `summary.totalVND` | ❌ | **Ô nhập tổng tiền VND**, mặc định `0`. Không tự suy ra từ subtotal/discount/shipping — do người nhập đơn tự điền. |
| `summary.totalUSD` | ❌ | **Ô nhập tổng tiền USD** (độc lập với VND, không tự quy đổi), mặc định `0`. |
| `commission` | ❌ | Hoa hồng của nhân viên bán hàng cho đơn này, mặc định `0`, ≥ 0. |
| `paidAmount` | ❌ | Số tiền khách đã trả, mặc định `0`. |
| `deliveryDate` | ❌ | ISO date string. |
| `notes`, `images` | ❌ | `images` là mảng URL. |
| `salespersonId` | ❌ | **Chỉ admin dùng được** — gán đơn cho 1 nhân viên khác thay vì chính mình (xem bên dưới). |

**Nhân viên bán hàng (`salesperson`)**: mặc định là chính người gọi API (lấy từ token). Nếu người gọi là `admin` và có gửi `salespersonId` (id của 1 user khác), đơn sẽ được gán cho nhân viên đó thay vì cho admin.

**`balance` (công nợ)** được backend tự tính = `summary.totalVND - paidAmount`, luôn tính trên VND.

### Response 201

```json
{
  "success": true,
  "message": "Tạo đơn hàng thành công",
  "data": {
    "id": "6a841f44335c7dbbbe3df175",
    "orderId": "ORD-0003",
    "salesperson": { "staffId": "6a841f43335c7dbbbe3df174", "name": "Le Thi Ban Hang" },
    "customer": { "name": "Nguyễn Văn Khách", "phone": "0901234567", "note": "Giao buổi chiều, cần kiểm tra hàng" },
    "items": [
      { "productName": "Tóc nối màu nâu", "quantity": 2, "unitPrice": 500000, "subtotal": 1000000 },
      { "productName": "Keo giữ nếp", "quantity": 1, "unitPrice": 100000, "subtotal": 100000 }
    ],
    "summary": { "subtotal": 1100000, "discount": 50000, "shipping": 20000, "totalVND": 1070000, "totalUSD": 43 },
    "commission": 100000,
    "status": "pending",
    "deliveryStatus": "pending",
    "paidAmount": 500000,
    "balance": 570000,
    "notes": "Khách VIP",
    "images": [],
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### Lỗi thường gặp

| statusCode | Nguyên nhân |
|---|---|
| 400 | Thiếu/sai định dạng field (xem `errors`) |
| 404 | `salespersonId` không tồn tại (khi admin gán cho người khác) |
| 409 | `orderId` tự đặt bị trùng (nếu có truyền tay) |

---

## 2. Danh sách đơn hàng — `GET /orders`

Hỗ trợ tìm kiếm, lọc, phân trang qua query string:

| Query param | Mô tả |
|---|---|
| `page` | Trang hiện tại, mặc định `1` |
| `limit` | Số item mỗi trang, mặc định `20`, tối đa `100` |
| `search` | Tìm theo `orderId`, `customer.name`, hoặc `customer.phone` |
| `status` | Lọc theo `pending` \| `processing` \| `completed` \| `cancelled` |
| `deliveryStatus` | Lọc theo `pending` \| `shipped` \| `delivered` \| `failed` |
| `salespersonId` | Lọc theo id nhân viên bán hàng |
| `customerId` | Lọc theo mã khách hàng |
| `fromDate`, `toDate` | Lọc theo khoảng `createdAt` (ISO date string) |

Ví dụ: `GET /orders?status=pending&deliveryStatus=pending&page=1&limit=10`

### Response 200

```json
{
  "success": true,
  "message": "Lấy danh sách đơn hàng thành công",
  "data": {
    "items": [ { "id": "...", "orderId": "ORD-0003", "...": "..." } ],
    "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
}
```

---

## 3. Chi tiết 1 đơn hàng — `GET /orders/:id`

### Response 200

Trả object đơn hàng đầy đủ (cùng dạng mục 1).

**Lỗi:** `400` `:id` không hợp lệ · `404` không tìm thấy đơn.

---

## 4. Cập nhật đơn hàng — `PATCH /orders/:id`

### Body

Mọi field optional, gửi field nào sửa field đó: `deliveryDate, customer, items, summary, commission, status, deliveryStatus, notes, images`.

```json
{
  "status": "completed",
  "summary": { "totalVND": 1100000 }
}
```

- Nếu gửi `items` mới, `subtotal` của từng item được tính lại tự động.
- Nếu gửi `summary.totalVND` mới, `balance` được tính lại tự động = `totalVND mới - paidAmount hiện tại`.
- Muốn đổi riêng trạng thái giao hàng hoặc thanh toán, nên dùng [mục 5](#5-cập-nhật-trạng-thái-giao-hàng--patch-ordersiddelivery-status)/[mục 6](#6-cập-nhật-thanh-toán--patch-ordersidpayment) thay vì gửi qua endpoint này.

### Response 200

Trả object đơn hàng đã cập nhật.

**Lỗi:** `400` sai định dạng hoặc `:id` không hợp lệ · `404` không tìm thấy đơn.

---

## 5. Cập nhật trạng thái giao hàng — `PATCH /orders/:id/delivery-status`

### Body

```json
{ "deliveryStatus": "delivered" }
```

Giá trị hợp lệ: `pending` \| `shipped` \| `delivered` \| `failed`. Khi set thành `delivered`, backend tự cập nhật `deliveryDate` = thời điểm hiện tại.

### Response 200

Trả object đơn hàng đã cập nhật. **Lỗi:** `400` giá trị không hợp lệ · `404` không tìm thấy đơn.

---

## 6. Cập nhật thanh toán — `PATCH /orders/:id/payment`

### Body

```json
{ "paidAmount": 1070000 }
```

`paidAmount` là **tổng số tiền đã thanh toán tính đến hiện tại** (không phải số tiền vừa trả thêm). Backend tự tính lại `balance = summary.totalVND - paidAmount`.

### Response 200

Trả object đơn hàng đã cập nhật (xem `paidAmount`, `balance` mới). **Lỗi:** `400` giá trị không hợp lệ · `404` không tìm thấy đơn.

---

## 7. Xóa đơn hàng (admin) — `DELETE /orders/:id`

Chỉ `role = "admin"` mới gọi được — `user` gọi sẽ nhận `403`.

### Response 200

```json
{ "success": true, "message": "Xóa đơn hàng thành công", "data": null }
```

**Lỗi:** `400` `:id` không hợp lệ · `403` không phải admin · `404` không tìm thấy đơn.

---

## 8. Đơn chưa thanh toán — `GET /orders/reports/unpaid`

Trả tất cả đơn có `balance > 0`, không phân trang. Ai đăng nhập cũng gọi được (không riêng admin).

```json
{
  "success": true,
  "message": "Lấy danh sách đơn chưa thanh toán thành công",
  "data": [ { "id": "...", "orderId": "ORD-0003", "balance": 570000, "...": "..." } ]
}
```

---

## 9. Báo cáo doanh thu (admin)

Cả 2 endpoint dưới đây chỉ tính trên đơn có `status = "completed"`, và chỉ `admin` gọi được (`403` nếu không phải admin). Doanh thu tính trên `summary.totalVND`.

### 9.1. Tổng doanh thu — `GET /orders/reports/revenue`

```json
{
  "success": true,
  "message": "Lấy tổng doanh thu thành công",
  "data": { "totalRevenue": 1070000, "totalCommission": 100000, "orderCount": 1 }
}
```

### 9.2. Doanh thu theo tháng — `GET /orders/reports/revenue-by-month`

```json
{
  "success": true,
  "message": "Lấy doanh thu theo tháng thành công",
  "data": [
    { "_id": "2026-08", "totalRevenue": 1070000, "totalCommission": 100000, "orderCount": 1 }
  ]
}
```

### 9.3. Doanh thu & hoa hồng theo nhân viên — `GET /orders/reports/revenue-by-salesperson`

Dùng để làm nền cho tính lương/hoa hồng theo từng nhân viên.

```json
{
  "success": true,
  "message": "Lấy doanh thu & hoa hồng theo nhân viên thành công",
  "data": [
    {
      "_id": "6a841f43335c7dbbbe3df174",
      "salespersonName": "Le Thi Ban Hang",
      "totalRevenue": 1070000,
      "totalCommission": 100000,
      "orderCount": 1
    }
  ]
}
```

---

## Ví dụ tích hợp

Dùng chung helper `apiFetch` (tự gắn token, tự refresh khi hết hạn) đã định nghĩa trong [account.md § 7](./account.md#7-helper-dùng-chung-cho-frontend-apifetch).

```ts
// Tạo đơn hàng
const order = await apiFetch("/orders", {
  method: "POST",
  body: JSON.stringify({
    customer: { name: "Nguyễn Văn Khách", phone: "0901234567" },
    items: [{ productName: "Tóc nối màu nâu", quantity: 2, unitPrice: 500000 }],
    summary: { totalVND: 1000000, totalUSD: 40 },
    commission: 100000,
    paidAmount: 500000,
  }),
});

// Danh sách đơn đang chờ giao
const { data } = await apiFetch("/orders?status=pending&deliveryStatus=pending");

// Cập nhật trạng thái giao hàng
await apiFetch(`/orders/${orderId}/delivery-status`, {
  method: "PATCH",
  body: JSON.stringify({ deliveryStatus: "delivered" }),
});

// Cập nhật thanh toán
await apiFetch(`/orders/${orderId}/payment`, {
  method: "PATCH",
  body: JSON.stringify({ paidAmount: 1000000 }),
});

// Báo cáo doanh thu theo nhân viên (chỉ admin)
const report = await apiFetch("/orders/reports/revenue-by-salesperson");
```
