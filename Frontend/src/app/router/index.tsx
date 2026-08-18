import { Route, Routes } from 'react-router-dom'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { StaffLayout } from '@/components/layout/StaffLayout'
import { Account } from '@/pages/Account/Account'
import { AdminUsers } from '@/pages/Admin/Users/AdminUsers'
import { Forbidden } from '@/pages/Forbidden/Forbidden'
import { Login } from '@/pages/Login/Login'
import { Customers } from '@/pages/Staff/Customers/Customers'
import { Dashboard } from '@/pages/Staff/Dashboard/Dashboard'
import { Orders } from '@/pages/Staff/Orders/Orders'
import { Salary } from '@/pages/Staff/Salary/Salary'
import { SalaryConfig } from '@/pages/Staff/SalaryConfig/SalaryConfig'
import { GuestOnlyRoute } from './guards/GuestOnlyRoute'
import { HomeRoute } from './guards/HomeRoute'
import { ProtectedRoute } from './guards/ProtectedRoute'

/**
 * Route table for the app.
 * - "/" chỉ là trang public khi CHƯA đăng nhập (xem HomeRoute).
 * - "/admin" (role admin): Quản lý người dùng.
 * - "/staff" (role user): khu làm việc với Dashboard / Đơn hàng / Khách hàng / Tiền lương / Cấu hình lương
 *   (mỗi user tự cấu hình lương cơ bản của chính mình, xem SalaryConfig).
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route
        path="/login"
        element={
          <GuestOnlyRoute>
            <Login />
          </GuestOnlyRoute>
        }
      />
      <Route
        path="/account"
        element={
          <ProtectedRoute>
            <Account />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminUsers />} />
      </Route>

      <Route
        path="/staff"
        element={
          <ProtectedRoute roles={['user']}>
            <StaffLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="orders" element={<Orders />} />
        <Route path="customers" element={<Customers />} />
        <Route path="salary" element={<Salary />} />
        <Route path="salary-config" element={<SalaryConfig />} />
      </Route>

      <Route path="/403" element={<Forbidden />} />
    </Routes>
  )
}
