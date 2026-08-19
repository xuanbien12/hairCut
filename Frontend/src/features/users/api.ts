import { axiosClient } from '@/services/axiosClient'
import type { ApiEnvelope } from '@/types'
import type {
  ChangeMyPasswordPayload,
  CreateUserPayload,
  UpdateMyProfilePayload,
  UpdateUserPayload,
  User,
  UserListParams,
  UserListResult,
} from './types'

export function listUsers(params: UserListParams = {}) {
  return axiosClient.get<ApiEnvelope<UserListResult>, ApiEnvelope<UserListResult>>('/users', {
    params,
  })
}

export function getUserById(id: string) {
  return axiosClient.get<ApiEnvelope<User>, ApiEnvelope<User>>(`/users/${id}`)
}

export function createUser(payload: CreateUserPayload) {
  return axiosClient.post<ApiEnvelope<User>, ApiEnvelope<User>>('/users', payload)
}

export function updateUser(id: string, payload: UpdateUserPayload) {
  return axiosClient.patch<ApiEnvelope<User>, ApiEnvelope<User>>(`/users/${id}`, payload)
}

export function deleteUser(id: string) {
  return axiosClient.delete<ApiEnvelope<null>, ApiEnvelope<null>>(`/users/${id}`)
}

/** Self-service profile update — only the fields the logged-in user is allowed to change themselves. */
export function updateMyProfile(payload: UpdateMyProfilePayload) {
  return axiosClient.patch<ApiEnvelope<User>, ApiEnvelope<User>>('/users/me', payload)
}

/** Self-service password change — requires the current password, unlike admin's PATCH /users/:id. */
export function changeMyPassword(payload: ChangeMyPasswordPayload) {
  return axiosClient.patch<ApiEnvelope<null>, ApiEnvelope<null>>('/users/me/password', payload)
}
