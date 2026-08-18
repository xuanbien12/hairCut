import type { Pagination } from '@/types'

export type Payroll = {
  id: string
  user: { id: string; username: string; fullName: string } | string
  month: number
  year: number
  baseSalary: number
  commission: number
  bonus: number
  deduction: number
  netSalary: number
  note?: string
  isPaid: boolean
  paidAt: string | null
  createdAt: string
  updatedAt: string
}

export type PayrollListParams = Partial<{
  page: number
  limit: number
  month: number
  year: number
}>

export type PayrollListResult = {
  items: Payroll[]
  pagination: Pagination
}

/** Order fields returned by GET /payrolls/me/overview — only what the salary
 * month-detail table needs, not a full Order model (no orders feature yet). */
export type PayrollOrderSummary = {
  id: string
  orderId: string
  customer: { customerId?: string; name: string; phone?: string }
  summary: { totalVND: number }
  commission: number
  status: 'pending' | 'processing' | 'completed' | 'cancelled'
  createdAt: string
}

export type PayrollMonthOverview = {
  payroll: Payroll | null
  overview: {
    baseSalary: number
    netSalary: number
    totalOrders: number
    totalCustomers: number
    totalOrderValue: number
    totalCommission: number
  }
  orders: PayrollOrderSummary[]
}
