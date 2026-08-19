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
  summary: { totalVND: number; totalUSD: number }
  commission: number
  status: 'pending' | 'processing' | 'completed' | 'cancelled'
  createdAt: string
}

export type PayrollMonthOverview = {
  payroll: Payroll | null
  overview: {
    /** Ước tính theo cấu hình lương hiện hành nếu payroll === null (xem docApi/salary.md §2). */
    baseSalary: number
    /** Ước tính = baseSalary + totalCommission nếu payroll === null. */
    netSalary: number
    totalOrders: number
    totalCustomers: number
    totalOrderValue: number
    totalOrderValueUSD: number
    totalCommission: number
  }
  orders: PayrollOrderSummary[]
}

/** 1 tháng trong tổng quan năm — xem docApi/salary.md §3. totalOrders/
 * totalOrderValueVND/totalOrderValueUSD/totalCommission luôn tính từ đơn
 * hàng completed thật, độc lập với hasPayroll (tháng chưa có bảng lương
 * vẫn có thể đã bán hàng). Khi hasPayroll === false, baseSalary/netSalary
 * là ƯỚC TÍNH (theo cấu hình lương hiện hành + hoa hồng sống) — không phải
 * số liệu đã chốt. */
export type PayrollMonthStat = {
  month: number
  hasPayroll: boolean
  baseSalary: number
  netSalary: number
  isPaid: boolean
  totalOrders: number
  totalOrderValueVND: number
  totalOrderValueUSD: number
  totalCommission: number
}

export type PayrollYearlyOverview = {
  year: number
  months: PayrollMonthStat[]
  summary: {
    totalBaseSalary: number
    totalNetSalary: number
    totalCommission: number
    totalOrders: number
    totalOrderValueVND: number
    totalOrderValueUSD: number
    /** null nếu năm đó chưa có bảng lương nào (chỉ xét tháng hasPayroll=true). */
    highestMonth: { month: number; netSalary: number } | null
    lowestMonth: { month: number; netSalary: number } | null
  }
}
