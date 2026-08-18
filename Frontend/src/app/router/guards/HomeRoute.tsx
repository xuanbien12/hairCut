import { Navigate } from 'react-router-dom'
import { getRoleHomePath } from '@/features/auth/roleHomePath'
import { useAuthStore } from '@/store/useAuthStore'

/**
 * "/" không có trang public riêng — đã đăng nhập thì đưa thẳng vào khu của
 * role đó (/admin hoặc /staff), chưa đăng nhập thì đưa về /login.
 */
export function HomeRoute() {
  const user = useAuthStore((state) => state.user)

  return <Navigate to={user ? getRoleHomePath(user.role) : '/login'} replace />
}
