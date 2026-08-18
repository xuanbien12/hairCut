import { create } from 'zustand'

type UIState = {
  isMobileNavOpen: boolean
  openMobileNav: () => void
  closeMobileNav: () => void
}

/**
 * Example of a global client-state store with zustand. Use one small store
 * per concern (UI state, cart state, ...) instead of one giant store.
 * Server data (API responses) belongs in React Query, not here.
 */
export const useUIStore = create<UIState>((set) => ({
  isMobileNavOpen: false,
  openMobileNav: () => set({ isMobileNavOpen: true }),
  closeMobileNav: () => set({ isMobileNavOpen: false }),
}))
