import { axiosClient } from '@/services/axiosClient'
import type { ApiEnvelope } from '@/types'
import type {
  Customer,
  CustomerListParams,
  CustomerListResult,
  CreateCustomerPayload,
  UpdateCustomerPayload,
  CustomerOrderSummary,
  CustomerOrderSummaryParams,
  TopCustomersResult,
} from './types'

export function listCustomers(params: CustomerListParams = {}) {
  return axiosClient.get<ApiEnvelope<CustomerListResult>, ApiEnvelope<CustomerListResult>>(
    '/customers',
    { params },
  )
}

export function getCustomerById(id: string) {
  return axiosClient.get<ApiEnvelope<Customer>, ApiEnvelope<Customer>>(`/customers/${id}`)
}

export function createCustomer(payload: CreateCustomerPayload) {
  return axiosClient.post<ApiEnvelope<Customer>, ApiEnvelope<Customer>>('/customers', payload)
}

export function updateCustomer(id: string, payload: UpdateCustomerPayload) {
  return axiosClient.patch<ApiEnvelope<Customer>, ApiEnvelope<Customer>>(`/customers/${id}`, payload)
}

export function deleteCustomer(id: string) {
  return axiosClient.delete<ApiEnvelope<null>, ApiEnvelope<null>>(`/customers/${id}`)
}

export function getCustomerOrderSummary(id: string, params: CustomerOrderSummaryParams = {}) {
  return axiosClient.get<ApiEnvelope<CustomerOrderSummary>, ApiEnvelope<CustomerOrderSummary>>(
    `/customers/${id}/orders`,
    { params },
  )
}

export function getTopCustomers(limit = 5, year?: number, month?: number) {
  return axiosClient.get<ApiEnvelope<TopCustomersResult>, ApiEnvelope<TopCustomersResult>>(
    '/customers/reports/top',
    { params: { limit, year, month } },
  )
}
