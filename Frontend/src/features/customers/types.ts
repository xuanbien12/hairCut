import type { Pagination } from '@/types'

/** Matches Customer.toSafeObject() in the backend (Backend/src/models/customer.model.js). */
export type Customer = {
  id: string
  name: string
  phone?: string
  createdAt: string
  updatedAt: string
}

export type CustomerListParams = Partial<{
  page: number
  limit: number
  search: string
}>

export type CustomerListResult = {
  items: Customer[]
  pagination: Pagination
}

export type CreateCustomerPayload = {
  name: string
  phone?: string
}
