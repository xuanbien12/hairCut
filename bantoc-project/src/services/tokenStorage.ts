const ACCESS_TOKEN_KEY = 'bantoc:accessToken'
const REFRESH_TOKEN_KEY = 'bantoc:refreshToken'

/**
 * accessToken → sessionStorage (short-lived, 30' — cleared when the tab closes).
 * refreshToken → localStorage (7 days — survives closing the tab).
 * This matches the storage strategy documented in docApi/account.md §7.
 */
export const tokenStorage = {
  getAccessToken: () => sessionStorage.getItem(ACCESS_TOKEN_KEY),
  setAccessToken: (token: string) => sessionStorage.setItem(ACCESS_TOKEN_KEY, token),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string) => localStorage.setItem(REFRESH_TOKEN_KEY, token),
  hasSession: () => Boolean(localStorage.getItem(REFRESH_TOKEN_KEY)),
  clear: () => {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  },
}
