import { Spin } from 'antd'
import { useEffect, type ReactNode } from 'react'
import { getMe } from '@/features/auth/api'
import { tokenStorage } from '@/services/tokenStorage'
import { useAuthStore } from '@/store/useAuthStore'

/**
 * Restores the session on app load by calling GET /auth/me when a refresh
 * token is present (see docApi/account.md §4). Blocks rendering behind a
 * spinner until this resolves, so route guards never see a stale
 * "logged out" state and redirect a still-valid session to /login.
 */
export function AuthBootstrap({ children }: { children: ReactNode }) {
  const isBootstrapping = useAuthStore((state) => state.isBootstrapping)
  const setUser = useAuthStore((state) => state.setUser)
  const clearUser = useAuthStore((state) => state.clearUser)

  useEffect(() => {
    if (!tokenStorage.hasSession()) {
      clearUser()
      return
    }
    getMe()
      .then((envelope) => setUser(envelope.data))
      .catch(() => {
        tokenStorage.clear()
        clearUser()
      })
    // Runs once on mount to restore the session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (isBootstrapping) {
    return (
      <div
        style={{
          display: 'flex',
          minHeight: '100svh',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Spin size="large" />
      </div>
    )
  }

  return <>{children}</>
}
