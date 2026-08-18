import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listOrders } from '../api'
import type { OrderListParams } from '../types'

export function useOrders(params: OrderListParams = {}) {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: () => listOrders(params),
    select: (envelope) => envelope.data,
    placeholderData: keepPreviousData,
  })
}
