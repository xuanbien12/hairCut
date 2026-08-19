import type { AuthUser } from '@/features/auth/types'
import type { Pagination, UserRole } from '@/types'

export type User = AuthUser

export type UserListParams = Partial<{
  page: number
  limit: number
  search: string
  role: UserRole
  isActive: boolean
}>

export type UserListResult = {
  items: User[]
  pagination: Pagination
}

export type CreateUserPayload = {
  username: string
  fullName: string
  email: string
  password: string
  role?: UserRole
  baseSalary?: number
}

export type UpdateUserPayload = Partial<{
  username: string
  fullName: string
  email: string
  role: UserRole
  isActive: boolean
  password: string
  baseSalary: number
}>

/** Self-service: chỉ những field người dùng được phép tự sửa (không role/isActive/username/baseSalary). */
export type UpdateMyProfilePayload = Partial<{
  fullName: string
  email: string
  avatar: string
}>

export type ChangeMyPasswordPayload = {
  currentPassword: string
  newPassword: string
}
