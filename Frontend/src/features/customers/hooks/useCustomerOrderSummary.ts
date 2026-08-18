import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getCustomerOrderSummary } from '../api'
import type { CustomerOrderSummaryParams } from '../types'

export function useCustomerOrderSummary(id: string | undefined, params: CustomerOrderSummaryParams = {}) {
  return useQuery({
    queryKey: ['customers', id, 'orders', params],
    queryFn: () => getCustomerOrderSummary(id!, params),
    select: (envelope) => envelope.data,
    enabled: !!id,
    placeholderData: keepPreviousData,
  })
}
