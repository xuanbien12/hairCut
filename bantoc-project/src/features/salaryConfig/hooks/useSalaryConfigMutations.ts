import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bulkUpsertMySalaryConfigs, deleteMySalaryConfig, upsertMySalaryConfig } from '../api'

export function useUpsertMySalaryConfig() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: upsertMySalaryConfig,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['salary-configs', 'me'] }),
  })
}

export function useBulkUpsertMySalaryConfigs() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: bulkUpsertMySalaryConfigs,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['salary-configs', 'me'] }),
  })
}

export function useDeleteMySalaryConfig() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteMySalaryConfig,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['salary-configs', 'me'] }),
  })
}
