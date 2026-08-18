import { useQuery } from '@tanstack/react-query'
import { getMyMonthOverview } from '../api'

export function useMyMonthOverview(month: number | null, year: number | null) {
  return useQuery({
    queryKey: ['payrolls', 'me', 'overview', month, year],
    queryFn: () => getMyMonthOverview(month as number, year as number),
    select: (envelope) => envelope.data,
    enabled: month != null && year != null,
  })
}
