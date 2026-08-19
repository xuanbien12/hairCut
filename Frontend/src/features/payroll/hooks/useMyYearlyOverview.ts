import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getMyYearlyOverview } from '../api'

export function useMyYearlyOverview(year: number, enabled = true) {
  return useQuery({
    queryKey: ['payrolls', 'me', 'yearly-overview', year],
    queryFn: () => getMyYearlyOverview(year),
    select: (envelope) => envelope.data,
    placeholderData: keepPreviousData,
    enabled,
  })
}
