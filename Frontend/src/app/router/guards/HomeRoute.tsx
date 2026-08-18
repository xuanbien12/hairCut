import { Navigate } from 'react-router-dom'
import { getRoleHomePath } from '@/features/auth/roleHomePath'
import { Home } from '@/pages/Home/Home'
import { useAuthStore } from '@/store/useAuthStore'

/**
 * "/" chỉ hiện trang public (storefront) cho khách chưa đăng nhập. Đây là
 * phần mềm quản lý — đã đăng nhập thì "/" phải đưa thẳng vào khu của role
 * đó (/admin hoặc /staff), không hiện lại trang public.
 */
export function HomeRoute() {
  const user = useAuthStore((state) => state.user)

  if (user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }

  return <Home />
}
