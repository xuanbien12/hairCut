import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getOrderDashboardSummary } from '../api'

export function useOrderDashboardSummary(year: number, month?: number) {
  return useQuery({
    queryKey: ['orders', 'dashboard-summary', year, month],
    queryFn: () => getOrderDashboardSummary(year, month),
    select: (envelope) => envelope.data,
    placeholderData: keepPreviousData,
  })
}
