# CLAUDE.md — bantoc-project (frontend)

Hướng dẫn bắt buộc khi Claude (hoặc bất kỳ ai) phát triển thêm tính năng trong dự án React + Vite + TypeScript này.

## 1. Nguyên tắc bắt buộc: luôn dùng component dùng chung

Đây là quy tắc quan trọng nhất của dự án.

- **Trước khi viết UI mới**, phải kiểm tra `src/components/ui`, `src/components/common`, `src/components/layout` xem đã có component phù hợp chưa. Nếu có → tái sử dụng. Nếu gần giống nhưng thiếu prop → mở rộng component đó bằng props, **không** copy-paste rồi sửa.
- **Không** viết UI lặp lại (button, card, input, modal, badge, empty-state, page header...) trực tiếp trong `pages/` hoặc `features/`. Mọi phần tử UI xuất hiện ≥ 2 nơi bắt buộc phải là component dùng chung trong `src/components`.
- Component chỉ dùng cho **một** feature duy nhất thì đặt trong `src/features/<feature>/components/`, không đặt trong `src/components`.
- Không import trực tiếp từ `antd` trong `pages/` hoặc `features/` cho các phần tử đã có wrapper dùng chung (vd: `Button`). Luôn import từ `@/components/ui/...`. Việc này giúp khi cần đổi thư viện UI hoặc thêm style riêng, chỉ sửa một chỗ.
- Mỗi component dùng chung đặt trong thư mục riêng: `ComponentName/ComponentName.tsx` + `index.ts` (barrel export). Style riêng (nếu cần ngoài antd token) dùng CSS Module: `ComponentName.module.css`.
- Props phải có interface/type rõ ràng, không dùng `any`.

## 2. Design pattern: Feature-based + Atomic-lite components

Dự án dùng kết hợp 2 pattern phổ biến và dễ dùng với team nhỏ/vừa:

1. **Feature-based architecture** — code nghiệp vụ (sản phẩm, giỏ hàng, đơn hàng, auth...) tổ chức theo `src/features/<feature-name>/`, mỗi feature tự chứa `components/`, `hooks/`, `api.ts`, `types.ts` riêng. Feature không import chéo lẫn nhau; muốn dùng chung thì đưa lên `src/components`, `src/hooks`, `src/services`, `src/types`.
2. **Atomic-lite cho component dùng chung** — trong `src/components` chia theo 3 tầng đơn giản (không cầu kỳ như Atomic Design đầy đủ):
   - `ui/` — thành phần nhỏ nhất, không chứa logic nghiệp vụ (Button, Input, Tag, Badge...).
   - `common/` — thành phần ghép từ nhiều `ui/`, dùng lại ở nhiều trang nhưng không gắn với 1 feature (ThemeSwitcher, ProductCard, EmptyState...).
   - `layout/` — khung trang (Header, Footer, MainLayout, Sidebar).

Ví dụ khi thêm feature "sản phẩm":

```
src/features/product/
  api.ts            # gọi API qua axiosClient, KHÔNG gọi axios trực tiếp trong component
  types.ts          # type riêng của feature (type dùng chung thì để src/types)
  hooks/
    useProducts.ts  # dùng @tanstack/react-query
  components/
    ProductFilterBar.tsx   # UI chỉ dùng trong feature product
src/pages/ProductList/
  ProductList.tsx   # ghép MainLayout + feature product lại thành 1 trang, gắn route
```

## 3. Hệ thống 3 theme: Trắng / Hồng / Đen

Về bản chất đây là 2 layout (sáng/tối) + 1 màu nhấn (accent) thay thế:

- **Trắng** — layout sáng, màu nhấn (accent) giữ **nguyên màu mặc định của antd** (xanh `#1677ff`), không override.
- **Hồng** — **giống hệt layout sáng** (cùng nền, cùng màu chữ, cùng border...), chỉ khác duy nhất màu nhấn của thư viện đổi thành **hồng** thay vì đen.
- **Đen** — layout tối (dark mode) riêng, màu nhấn hồng trên nền tối.

Vì vậy `white` và `pink` dùng chung toàn bộ biến layout (`--color-bg`, `--color-surface`, `--color-text`, `--color-border`...), chỉ khác `--color-primary`. Khi sửa layout sáng thì sửa 1 chỗ áp dụng cho cả 2 theme; khi cần đổi accent thì chỉ sửa `--color-primary`/`colorPrimary`.

Định nghĩa tại `src/styles/theme.tokens.ts` (token cho antd `ConfigProvider`) và `src/styles/theme.css` (CSS variable cho phần tử không qua antd). Theme đang active được set qua thuộc tính `data-theme` trên `<html>`, quản lý bởi `ThemeProvider` (`src/app/providers/ThemeProvider.tsx`) và hook `useAppTheme()`.

Quy tắc bắt buộc:

- **Không hardcode màu** (hex/rgb) trong component. Luôn dùng:
  - Component antd → tự động ăn theme qua `ConfigProvider`, không cần làm gì thêm.
  - Component tự viết CSS/CSS Module → dùng biến `var(--color-bg)`, `var(--color-surface)`, `var(--color-text)`, `var(--color-text-muted)`, `var(--color-border)`, `var(--color-primary)`, `var(--color-primary-contrast)`.
- Thêm theme thứ 4 (nếu sau này cần) thì phải thêm đồng thời ở cả `theme.tokens.ts` **và** `theme.css`, thêm vào mảng `THEME_NAMES` — không thêm ở một chỗ rồi quên chỗ kia.
- Mọi component dùng chung mới phải tự kiểm tra bằng mắt ở cả 3 theme trước khi coi là hoàn thành (chuyển theme bằng `ThemeSwitcher` ở header).

## 4. Cấu trúc thư mục

```
src/
  app/
    providers/        # ThemeProvider, AuthBootstrap, AppProviders (Theme + Auth + React Query + Router)
    router/
      index.tsx        # khai báo route
      guards/           # ProtectedRoute, GuestOnlyRoute
  components/
    ui/                # atom dùng chung, bọc antd (Button, ...)
    common/             # component ghép, dùng nhiều nơi, không thuộc feature nào
    layout/             # MainLayout (trang public), AuthLayout (login/register), AdminLayout (sidebar, role admin), StaffLayout (sidebar, role user)
  features/             # module nghiệp vụ, mỗi feature 1 thư mục con (auth, users, payroll, salaryConfig, ...)
  pages/                # trang gắn với route, ghép layout + feature lại
    Admin/               # role admin — Users (quản lý người dùng), SalaryConfig (cấu hình lương)
    Staff/               # role user — Dashboard, Orders, Customers, Salary
  services/              # axiosClient.ts, tokenStorage.ts
  store/                 # zustand store cho client state (KHÔNG dùng cho server data)
  hooks/                 # hook dùng chung nhiều feature
  types/                 # type/interface dùng chung nhiều feature (ApiEnvelope, UserRole, ...)
  utils/                 # hàm thuần, không phụ thuộc React
  constants/              # hằng số toàn app
  styles/                 # theme.tokens.ts, theme.css
docApi/                  # tài liệu API do backend cung cấp — nguồn sự thật cho field/route/response shape
```

Import dùng alias `@/...` (trỏ tới `src/`) thay vì đường dẫn tương đối dài (`../../../`).

## 5. Thư viện đã cài & cách dùng

| Thư viện | Mục đích | Quy tắc dùng |
|---|---|---|
| `antd` + `@ant-design/icons` | Bộ UI component chính | Không import thẳng trong feature/page nếu đã có wrapper trong `components/ui`; theme qua `ConfigProvider` (đã cấu hình sẵn) |
| `axios` | Gọi API | Luôn qua `src/services/axiosClient.ts` (đã cấu hình `baseURL`, `timeout`, interceptor), không gọi `axios`/`fetch` trực tiếp trong component |
| `@tanstack/react-query` | Cache/quản lý server state | Data lấy từ API dùng `useQuery`/`useMutation`, không lưu vào zustand hay `useState` cho dữ liệu server |
| `zustand` | Client state (UI state, filter tạm, giỏ hàng phía client...) | Một store nhỏ cho mỗi mối quan tâm, không gộp thành 1 store khổng lồ; xem ví dụ `src/store/useUIStore.ts` |
| `react-router-dom` | Routing | Khai báo route tập trung ở `src/app/router/index.tsx`, mỗi trang là 1 thư mục trong `src/pages` |

Biến môi trường API base URL: `VITE_API_BASE_URL` (file `.env`, xem `.env.example`; `.env` không commit — trỏ tới `http://localhost:5000/api` khi chạy Backend local).

Mọi response từ backend đều bọc trong envelope `{ success, message, data }` (type `ApiEnvelope<T>` ở `src/types/index.ts`). Hàm trong `features/*/api.ts` trả `Promise<ApiEnvelope<T>>`, lấy dữ liệu thật qua `envelope.data`. **Không đoán field** — tài liệu API chính xác nằm ở `docApi/*.md`, đọc trước khi thêm/sửa bất kỳ lời gọi API nào.

## 6. Xác thực & phân quyền route

- **Lưu token**: `accessToken` → `sessionStorage`, `refreshToken` → `localStorage` (qua `src/services/tokenStorage.ts`), theo đúng chiến lược trong `docApi/account.md` §7. Không tự ý đổi sang lưu token trong zustand/cookie nếu không có lý do.
- **Gắn token & tự refresh**: `src/services/axiosClient.ts` tự gắn header `Authorization` từ `accessToken`, và khi gặp `401` sẽ tự gọi `/auth/refresh` một lần rồi thử lại request gốc; nếu refresh cũng thất bại thì clear token + clear session trong `useAuthStore`. Không tự viết lại logic refresh ở nơi khác.
- **Khôi phục phiên đăng nhập lúc load lại trang**: `AuthBootstrap` (`src/app/providers/AuthBootstrap.tsx`) gọi `GET /auth/me` nếu còn `refreshToken`, chặn render bằng `Spin` cho tới khi biết chắc trạng thái đăng nhập — tránh route guard redirect nhầm trước khi kịp khôi phục phiên.
- **Route guard**: bọc route cần đăng nhập bằng `<ProtectedRoute>` (`src/app/router/guards/ProtectedRoute.tsx`), truyền `roles={['admin']}`/`roles={['user']}` nếu chỉ role đó được vào (chưa đăng nhập → về `/login`, sai role → về `/403`). Bọc route chỉ dành cho khách (vd `/login`) bằng `<GuestOnlyRoute>` (đã đăng nhập thì tự về trang chính của role mình, xem bên dưới).
- **2 role, 2 khu riêng biệt — không dùng chung layout**:
  - `admin` → khu quản trị `/admin` với route lồng nhau qua `<Outlet/>`: `/admin` (Quản lý người dùng), `/admin/salary-config` (Cấu hình lương) — dùng chung `AdminLayout` (sidebar, cùng pattern với `StaffLayout`, cả 2 đều dựng trên `DashboardShell`).
  - `user` → khu làm việc `/staff` với route lồng nhau: `/staff` (Dashboard), `/staff/orders` (Đơn hàng), `/staff/customers` (Khách hàng), `/staff/salary` (Tiền lương) — dùng chung `StaffLayout` (sidebar) + `<Outlet/>`.
  - Thêm trang mới cho 1 khu thì thêm 1 `<Route>` con trong `router/index.tsx` và 1 mục trong `NAV_ITEMS` của layout tương ứng (`AdminLayout`/`StaffLayout`).
  - **Không trộn 2 khu này** — admin không thấy Dashboard/Orders/Customers, user không thấy Quản lý người dùng/Cấu hình lương.
- **Điều hướng theo role**: `getRoleHomePath(role)` (`src/features/auth/roleHomePath.ts`) trả về `/admin` hoặc `/staff` — dùng ngay sau khi đăng nhập thành công (`LoginForm`) và khi `GuestOnlyRoute` phải đưa người đã đăng nhập đi đâu đó. Thêm role mới phải cập nhật hàm này (và đồng bộ với backend `Backend/src/constants/roles.js`).

## 7. Quy ước chung

- TypeScript strict, không dùng `any` nếu tránh được.
- Đặt tên component/file theo PascalCase, hook theo `useXxx`, mỗi component 1 thư mục kèm `index.ts` barrel export.
- Không thêm thư viện mới nếu chức năng đã có sẵn trong `antd`, `axios`, `zustand`, `@tanstack/react-query`.
