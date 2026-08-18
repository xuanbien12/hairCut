import type { UserRole } from '@/types'

export type LoginPayload = {
  identifier: string
  password: string
}

/** Matches User.toSafeObject() in the backend (Backend/src/models/user.model.js). */
export type AuthUser = {
  id: string
  username: string
  fullName: string
  email: string
  avatar: string
  role: UserRole
  isActive: boolean
  baseSalary: number
  createdAt: string
  updatedAt: string
}

export type LoginResult = {
  user: AuthUser
  accessToken: string
  refreshToken: string
}
