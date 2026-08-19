# Account — Đăng ký / Đăng nhập / Hồ sơ / Quản lý người dùng

Xem quy ước chung (base URL, format response, mã lỗi) tại [README.md](./README.md).

## Mục lục

1. [Đăng ký](#1-đăng-ký--post-authregister)
2. [Đăng nhập](#2-đăng-nhập--post-authlogin)
3. [Làm mới access token](#3-làm-mới-access-token--post-authrefresh)
4. [Lấy thông tin tài khoản hiện tại](#4-lấy-thông-tin-tài-khoản-hiện-tại--get-authme)
5. [Tự cập nhật hồ sơ](#5-tự-cập-nhật-hồ-sơ--patch-usersme)
6. [Quản lý người dùng (admin)](#6-quản-lý-người-dùng-dành-cho-admin)
7. [Helper dùng chung cho frontend](#7-helper-dùng-chung-cho-frontend-apifetch)

---

## 1. Đăng ký — `POST /auth/register`

Tài khoản tạo qua API này luôn có `role = "user"` — không thể tự đăng ký làm admin.

**Body:**

```json
{
  "username": "khach01",
  "fullName": "Nguyễn Văn A",
  "email": "khach01@example.com",
  "password": "matkhau123",
  "avatar": "https://example.com/avatar.jpg"
}
```

| Field    | Bắt buộc | Ràng buộc                             |
| -------- | -------- | ------------------------------------- |
| username | ✅       | 3–30 ký tự, chỉ gồm chữ, số, `_`, `.` |
| fullName | ✅       | không rỗng                            |
| email    | ✅       | đúng định dạng email                  |
| password | ✅       | tối thiểu 6 ký tự                     |
| avatar   | ❌       | phải là URL hợp lệ nếu có             |

**Response 201:**

```json
{
  "success": true,
  "message": "Đăng ký thành công",
  "data": {
    "user": {
      "id": "6a8404ba7ec2fa850b25f17e",
      "username": "khach01",
      "fullName": "Nguyễn Văn A",
      "email": "khach01@example.com",
      "avatar": "",
      "role": "user",
      "isActive": true,
      "createdAt": "2026-08-18T07:07:38.126Z",
      "updatedAt": "2026-08-18T07:07:38.126Z"
    },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi..."
  }
}
```

Backend trả sẵn `accessToken`/`refreshToken` — frontend có thể coi như đăng nhập luôn, không cần gọi thêm `/auth/login`.

**Lỗi thường gặp:** `400` sai định dạng field · `409` `username`/`email` đã tồn tại.

---

## 2. Đăng nhập — `POST /auth/login`

**Body:**

```json
{
  "identifier": "khach01",
  "password": "matkhau123"
}
```

`identifier` có thể là **username hoặc email**.

**Response 200:** cấu trúc `data` giống hệt phần đăng ký (`user`, `accessToken`, `refreshToken`).

**Lỗi thường gặp:** `400` thiếu field · `401` sai username/email hoặc sai mật khẩu · `403` tài khoản bị khóa (`isActive: false`).

---

## 3. Làm mới access token — `POST /auth/refresh`

Access token chỉ sống **30 phút**. Khi hết hạn, dùng refresh token (7 ngày) để lấy access token mới mà không cần đăng nhập lại.

**Body:**

```json
{ "refreshToken": "eyJhbGciOi..." }
```

**Response 200:**

```json
{
  "success": true,
  "message": "Làm mới token thành công",
  "data": { "accessToken": "eyJhbGciOi..." }
}
```

Chỉ trả `accessToken` mới — `refreshToken` cũ vẫn dùng tiếp đến khi hết hạn 7 ngày.

**Lỗi thường gặp:** `400` thiếu `refreshToken` · `401` refresh token sai/hết hạn/tài khoản không còn hoạt động → frontend nên coi như hết phiên, logout ngay, không tự thử lại.

---

## 4. Lấy thông tin tài khoản hiện tại — `GET /auth/me`

Header bắt buộc: `Authorization: Bearer <accessToken>`.

**Response 200:**

```json
{
  "success": true,
  "message": "Lấy thông tin thành công",
  "data": {
    "id": "6a8404ba7ec2fa850b25f17e",
    "username": "khach01",
    "fullName": "Nguyễn Văn A",
    "email": "khach01@example.com",
    "avatar": "",
    "role": "user",
    "isActive": true,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**Lỗi thường gặp:** `401` thiếu/sai/hết hạn token · `404` tài khoản trong token đã bị xóa.

**Khi nào dùng:** gọi lúc app khởi động (nếu đã có token lưu sẵn) để khôi phục phiên đăng nhập mà không cần nhập lại mật khẩu.

---

## 5. Tự cập nhật hồ sơ — `PATCH /users/me`

Áp dụng cho cả `user` và `admin` khi tự sửa hồ sơ chính mình. Header bắt buộc: `Authorization: Bearer <accessToken>`.

**Body** (mọi field optional, gửi field nào sửa field đó):

```json
{
  "fullName": "Tên mới",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

Chỉ sửa được `username, fullName, email, avatar`. **Không thể tự đổi `role`/`isActive`** — nếu body có gửi `role`, server tự bỏ qua field đó (không lỗi, chỉ không có tác dụng). Đổi role của người khác phải là admin, xem [mục 6](#6-quản-lý-người-dùng-dành-cho-admin).

**Response 200:** trả object user đã cập nhật (cùng dạng mục 4).

**Lỗi thường gặp:** `400` sai định dạng field · `401` chưa đăng nhập · `409` `username`/`email` mới đã bị dùng.

---

## 5b. Tự đổi mật khẩu — `PATCH /users/me/password`

Áp dụng cho cả `user` và `admin` khi tự đổi mật khẩu chính mình (khác mục 6.4 — admin đặt lại mật khẩu người khác không cần biết mật khẩu cũ). Header bắt buộc: `Authorization: Bearer <accessToken>`.

**Body:**

```json
{
  "currentPassword": "matkhaucu123",
  "newPassword": "matkhaumoi456"
}
```

| Field           | Bắt buộc | Ràng buộc                    |
| --------------- | -------- | ------------------------------ |
| currentPassword | ✅       | phải khớp mật khẩu hiện tại    |
| newPassword     | ✅       | tối thiểu 6 ký tự              |

**Response 200:**

```json
{ "success": true, "message": "Đổi mật khẩu thành công", "data": null }
```

**Lỗi thường gặp:** `400` thiếu field/mật khẩu mới quá ngắn/`currentPassword` sai · `401` chưa đăng nhập.

---

## 6. Quản lý người dùng (dành cho admin)

Tất cả endpoint dưới đây yêu cầu `Authorization: Bearer <accessToken>` của tài khoản có `role = "admin"` — nếu không sẽ nhận `403`.

### 6.1. Danh sách người dùng — `GET /users`

Hỗ trợ tìm kiếm, lọc, phân trang qua query string:

| Query param | Mô tả                                                                      |
| ----------- | -------------------------------------------------------------------------- |
| `page`      | Trang hiện tại, mặc định `1`                                               |
| `limit`     | Số item mỗi trang, mặc định `20`, tối đa `100`                             |
| `search`    | Tìm theo `username`, `fullName`, hoặc `email` (không phân biệt hoa/thường) |
| `role`      | Lọc theo `"admin"` hoặc `"user"`                                           |
| `isActive`  | Lọc theo trạng thái, truyền `"true"` hoặc `"false"`                        |

Ví dụ: `GET /users?search=nguyen&role=user&page=1&limit=10`

**Response 200:**

```json
{
  "success": true,
  "message": "Lấy danh sách người dùng thành công",
  "data": {
    "items": [
      { "id": "...", "username": "admin", "role": "admin", "...": "..." }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 2, "totalPages": 1 }
  }
}
```

### 6.2. Lấy chi tiết 1 người dùng — `GET /users/:id`

**Response 200:** object user (cùng dạng mục 4). **Lỗi:** `400` `:id` không hợp lệ · `404` không tìm thấy user.

### 6.3. Tạo người dùng mới — `POST /users`

Khác `/auth/register`, endpoint này cho phép admin **chỉ định role** (`admin` hoặc `user`) ngay khi tạo.

**Body:**

```json
{
  "username": "nhanvien01",
  "fullName": "Nhân Viên 01",
  "email": "nhanvien01@example.com",
  "password": "matkhau123",
  "role": "admin"
}
```

Ràng buộc field giống mục 1 (đăng ký), cộng thêm `role` optional (`"admin"` | `"user"`, mặc định `"user"`).

**Response 201:** trả object user vừa tạo. **Lỗi:** `400` sai định dạng · `409` trùng username/email.

### 6.4. Cập nhật người dùng — `PATCH /users/:id`

Admin sửa được **mọi field** của **bất kỳ user nào**, gồm cả `role`, `isActive`, và đặt lại `password`.

**Body** (mọi field optional):

```json
{
  "fullName": "Tên cập nhật",
  "role": "user",
  "isActive": false,
  "password": "matkhaumoi123"
}
```

`isActive: false` dùng để khóa tài khoản (chặn đăng nhập). `password` nếu gửi sẽ được hash lại trước khi lưu.

**Response 200:** object user đã cập nhật. **Lỗi:** `400` sai định dạng hoặc `:id` không phải ObjectId hợp lệ · `404` không tìm thấy user · `409` trùng username/email.

### 6.5. Xóa người dùng — `DELETE /users/:id`

**Response 200:**

```json
{ "success": true, "message": "Xóa người dùng thành công", "data": null }
```

**Lỗi:** `400` `:id` không hợp lệ · `404` không tìm thấy user.

---

## 7. Helper dùng chung cho frontend (`apiFetch`)

Tự gắn `accessToken` vào header, tự gọi `/auth/refresh` khi gặp `401`, tự logout khi refresh cũng thất bại. Dùng chung cho tất cả API ở trên.

```ts
const API_URL = import.meta.env.VITE_API_URL; // vd: http://localhost:5000/api

async function login(identifier: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message);

  localStorage.setItem("refreshToken", json.data.refreshToken);
  sessionStorage.setItem("accessToken", json.data.accessToken);
  return json.data.user;
}

function logout() {
  localStorage.removeItem("refreshToken");
  sessionStorage.removeItem("accessToken");
  window.location.href = "/login";
}

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) throw new Error("Chưa đăng nhập");

  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message);

  sessionStorage.setItem("accessToken", json.data.accessToken);
  return json.data.accessToken;
}

async function apiFetch(path: string, options: RequestInit = {}) {
  let accessToken = sessionStorage.getItem("accessToken");

  const doFetch = (token: string | null) =>
    fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

  let res = await doFetch(accessToken);

  if (res.status === 401) {
    try {
      accessToken = await refreshAccessToken();
      res = await doFetch(accessToken);
    } catch {
      logout();
      throw new Error("Phiên đăng nhập đã hết hạn");
    }
  }

  return res.json();
}

// Ví dụ dùng:
// const me = await apiFetch("/auth/me");
// const updated = await apiFetch("/users/me", { method: "PATCH", body: JSON.stringify({ fullName: "..." }) });
// const { data } = await apiFetch("/users?page=1&limit=20&search=nguyen"); // chỉ admin — data.items, data.pagination
// const user = await apiFetch(`/users/${id}`); // chỉ admin
```
