import axios, { type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/store/useAuthStore'
import type { ApiEnvelope } from '@/types'
import { tokenStorage } from './tokenStorage'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? '/api'

/**
 * Single shared axios instance. All API calls must go through this client
 * (or a wrapper in services/) — never call axios/fetch directly from
 * components, hooks, or pages. Auto-attaches the access token and
 * transparently refreshes it once on a 401 (see docApi/account.md §7).
 */
export const axiosClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

axiosClient.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

let refreshPromise: Promise<string> | null = null

async function refreshAccessToken(): Promise<string> {
  const refreshToken = tokenStorage.getRefreshToken()
  if (!refreshToken) throw new Error('Chưa đăng nhập')

  const response = await axios.post<ApiEnvelope<{ accessToken: string }>>(
    `${baseURL}/auth/refresh`,
    { refreshToken },
  )
  const { accessToken } = response.data.data
  tokenStorage.setAccessToken(accessToken)
  return accessToken
}

axiosClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config as RetryableConfig | undefined
    const isAuthEndpoint = originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/refresh')

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true
      try {
        refreshPromise ??= refreshAccessToken().finally(() => {
          refreshPromise = null
        })
        const accessToken = await refreshPromise
        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return axiosClient(originalRequest)
      } catch {
        tokenStorage.clear()
        useAuthStore.getState().clearUser()
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  },
)
