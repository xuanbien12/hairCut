import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listMySalaryConfigs } from '../api'
import type { SalaryConfigListParams } from '../types'

export function useMySalaryConfigs(params: SalaryConfigListParams = {}) {
  return useQuery({
    queryKey: ['salary-configs', 'me', params],
    queryFn: () => listMySalaryConfigs(params),
    select: (envelope) => envelope.data,
    placeholderData: keepPreviousData,
  })
}
