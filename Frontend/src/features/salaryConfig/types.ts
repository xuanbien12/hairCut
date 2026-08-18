import type { Pagination } from '@/types'

export type SalaryConfig = {
  id: string
  user: { id: string; username: string; fullName: string } | string
  month: number
  year: number
  baseSalary: number
  createdAt: string
  updatedAt: string
}

export type SalaryConfigListParams = Partial<{
  page: number
  limit: number
  userId: string
  year: number
}>

export type SalaryConfigListResult = {
  items: SalaryConfig[]
  pagination: Pagination
}

export type UpsertSalaryConfigPayload = {
  user: string
  month: number
  year: number
  baseSalary: number
}

export type BulkUpsertSalaryConfigPayload = {
  user: string
  baseSalary: number
  periods: { month: number; year: number }[]
}

/** Self-service payloads (POST /salary-configs/me...) — `user` is implied
 * server-side from the access token, not sent by the client. */
export type UpsertMySalaryConfigPayload = {
  month: number
  year: number
  baseSalary: number
}

export type BulkUpsertMySalaryConfigPayload = {
  baseSalary: number
  periods: { month: number; year: number }[]
}
