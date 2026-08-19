import { axiosClient } from '@/services/axiosClient'
import type { ApiEnvelope } from '@/types'
import type {
  PayrollListParams,
  PayrollListResult,
  PayrollMonthOverview,
  PayrollYearlyOverview,
} from './types'

export function listMyPayrolls(params: PayrollListParams = {}) {
  return axiosClient.get<ApiEnvelope<PayrollListResult>, ApiEnvelope<PayrollListResult>>(
    '/payrolls/me',
    { params },
  )
}

export function getMyMonthOverview(month: number, year: number) {
  return axiosClient.get<ApiEnvelope<PayrollMonthOverview>, ApiEnvelope<PayrollMonthOverview>>(
    '/payrolls/me/overview',
    { params: { month, year } },
  )
}

export function getMyYearlyOverview(year: number) {
  return axiosClient.get<ApiEnvelope<PayrollYearlyOverview>, ApiEnvelope<PayrollYearlyOverview>>(
    '/payrolls/me/yearly-overview',
    { params: { year } },
  )
}
