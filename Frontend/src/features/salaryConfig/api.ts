import { axiosClient } from '@/services/axiosClient'
import type { ApiEnvelope } from '@/types'
import type {
  BulkUpsertMySalaryConfigPayload,
  SalaryConfig,
  SalaryConfigListParams,
  SalaryConfigListResult,
  UpsertMySalaryConfigPayload,
} from './types'

export function listMySalaryConfigs(params: SalaryConfigListParams = {}) {
  return axiosClient.get<ApiEnvelope<SalaryConfigListResult>, ApiEnvelope<SalaryConfigListResult>>(
    '/salary-configs/me',
    { params },
  )
}

export function upsertMySalaryConfig(payload: UpsertMySalaryConfigPayload) {
  return axiosClient.post<ApiEnvelope<SalaryConfig>, ApiEnvelope<SalaryConfig>>(
    '/salary-configs/me',
    payload,
  )
}

export function bulkUpsertMySalaryConfigs(payload: BulkUpsertMySalaryConfigPayload) {
  return axiosClient.post<ApiEnvelope<SalaryConfig[]>, ApiEnvelope<SalaryConfig[]>>(
    '/salary-configs/me/bulk',
    payload,
  )
}

export function deleteMySalaryConfig(id: string) {
  return axiosClient.delete<ApiEnvelope<null>, ApiEnvelope<null>>(`/salary-configs/me/${id}`)
}
