import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { getRoleHomePath } from '@/features/auth/roleHomePath'
import { useAuthStore } from '@/store/useAuthStore'

/** Redirects an already-authenticated user away from guest-only pages (e.g. /login) to their own panel. */
export function GuestOnlyRoute({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user)

  if (user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }

  return <>{children}</>
}
