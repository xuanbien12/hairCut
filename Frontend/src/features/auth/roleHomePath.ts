import type { UserRole } from '@/types'

/**
 * admin → chỉ có 1 trang "Quản lý người dùng" (/admin).
 * user → khu làm việc với Dashboard / Đơn hàng / Khách hàng (/staff).
 * Dùng để điều hướng sau khi đăng nhập và khi user đã đăng nhập ghé /login.
 */
export function getRoleHomePath(role: UserRole): string {
  return role === 'admin' ? '/admin' : '/staff'
}
