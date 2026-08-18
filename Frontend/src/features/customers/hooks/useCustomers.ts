import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listCustomers } from '../api'
import type { CustomerListParams } from '../types'

export function useCustomers(params: CustomerListParams = {}) {
  return useQuery({
    queryKey: ['customers', params],
    queryFn: () => listCustomers(params),
    select: (envelope) => envelope.data,
    placeholderData: keepPreviousData,
  })
}
