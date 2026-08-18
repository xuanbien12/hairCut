// Barrel for cross-feature shared types (API DTOs, domain models used in 2+ features).
// Types used by a single feature live inside that feature's own folder instead.

/** Envelope every backend response is wrapped in (see Backend/src/utils/ApiResponse.js). */
export type ApiEnvelope<T> = {
  success: boolean
  message: string
  data: T
}

export type UserRole = 'user' | 'admin'

/** Pagination metadata shape shared by every paginated list endpoint. */
export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}
