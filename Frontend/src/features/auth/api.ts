import { axiosClient } from '@/services/axiosClient'
import type { ApiEnvelope } from '@/types'
import type { AuthUser, LoginPayload, LoginResult } from './types'

export function login(payload: LoginPayload) {
  return axiosClient.post<ApiEnvelope<LoginResult>, ApiEnvelope<LoginResult>>(
    '/auth/login',
    payload,
  )
}

export function getMe() {
  return axiosClient.get<ApiEnvelope<AuthUser>, ApiEnvelope<AuthUser>>('/auth/me')
}
