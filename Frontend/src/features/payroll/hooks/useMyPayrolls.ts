import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listMyPayrolls } from '../api'
import type { PayrollListParams } from '../types'

export function useMyPayrolls(params: PayrollListParams = {}) {
  return useQuery({
    queryKey: ['payrolls', 'me', params],
    queryFn: () => listMyPayrolls(params),
    select: (envelope) => envelope.data,
    placeholderData: keepPreviousData,
  })
}
