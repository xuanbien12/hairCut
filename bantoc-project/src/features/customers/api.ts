import { axiosClient } from '@/services/axiosClient'
import type { ApiEnvelope } from '@/types'
import type { Customer, CustomerListParams, CustomerListResult } from './types'

export function listCustomers(params: CustomerListParams = {}) {
  return axiosClient.get<ApiEnvelope<CustomerListResult>, ApiEnvelope<CustomerListResult>>(
    '/customers',
    { params },
  )
}

export function getCustomerById(id: string) {
  return axiosClient.get<ApiEnvelope<Customer>, ApiEnvelope<Customer>>(`/customers/${id}`)
}
