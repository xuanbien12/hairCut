import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getTopCustomers } from '../api'

export function useTopCustomers(limit = 5, year?: number, month?: number) {
  return useQuery({
    queryKey: ['customers', 'top', limit, year, month],
    queryFn: () => getTopCustomers(limit, year, month),
    select: (envelope) => envelope.data,
    placeholderData: keepPreviousData,
  })
}
