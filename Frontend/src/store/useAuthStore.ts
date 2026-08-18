import { create } from 'zustand'
import type { AuthUser } from '@/features/auth/types'

type AuthState = {
  user: AuthUser | null
  isAuthenticated: boolean
  /** True until the initial GET /auth/me bootstrap (see AuthBootstrap) resolves. */
  isBootstrapping: boolean
  setUser: (user: AuthUser) => void
  clearUser: () => void
}

/**
 * Current session's user + auth status. Tokens themselves live in
 * services/tokenStorage.ts (session/local storage), not here — this store
 * only mirrors "who is logged in", derived from GET /auth/me on boot or a
 * successful login.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isBootstrapping: true,
  setUser: (user) => set({ user, isAuthenticated: true, isBootstrapping: false }),
  clearUser: () => set({ user: null, isAuthenticated: false, isBootstrapping: false }),
}))
