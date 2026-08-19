import { Select, Typography } from 'antd'
import { useState } from 'react'
import { useMyMonthOverview } from '@/features/payroll/hooks/useMyMonthOverview'
import { useMyYearlyOverview } from '@/features/payroll/hooks/useMyYearlyOverview'
import type { PayrollListParams } from '@/features/payroll/types'
import { PayrollMonthlyCharts } from './PayrollMonthlyCharts'
import { PayrollMonthlyStats } from './PayrollMonthlyStats'
import { PayrollTrendChart } from './PayrollTrendChart'
import { PayrollYearlyCharts } from './PayrollYearlyCharts'
import { PayrollYearlyStats } from './PayrollYearlyStats'
import styles from './Salary.module.css'

const { Title } = Typography

const CURRENT_YEAR = new Date().getFullYear()
const CURRENT_MONTH = new Date().getMonth() + 1
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const year = CURRENT_YEAR - i
  return { label: `Năm ${year}`, value: year }
})
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  label: `Tháng ${i + 1}`,
  value: i + 1,
}))

/**
 * Staff's own salary overview — khối thống kê + biểu đồ từ GET
 * /payrolls/me/yearly-overview hoặc /me/overview (xem docApi/salary.md
 * §2-§3). Bộ lọc đặt TRÊN CÙNG, áp dụng cho toàn bộ phần bên dưới:
 * - Không chọn tháng ("Tất cả các tháng") → xem theo NĂM: thống kê/biểu đồ
 *   tổng năm, biểu đồ chia theo THÁNG (PayrollYearlyStats/Charts).
 * - Chọn 1 tháng cụ thể → xem theo THÁNG đó: thống kê/biểu đồ riêng tháng
 *   đó, biểu đồ chia theo NGÀY trong tháng (PayrollMonthlyStats/Charts).
 * Mặc định lúc vào trang là NĂM + THÁNG hiện tại (không phải "Tất cả các
 * tháng") — vào trang là thấy ngay số liệu tháng này, đổi/xóa bộ lọc tháng
 * để xem lại cả năm.
 */
export function Salary() {
  const [filters, setFilters] = useState<PayrollListParams>({
    year: CURRENT_YEAR,
    month: CURRENT_MONTH,
  })

  const year = filters.year ?? CURRENT_YEAR
  const isMonthMode = filters.month != null

  const { data: yearlyOverview, isLoading: isYearlyLoading } = useMyYearlyOverview(
    year,
    !isMonthMode,
  )
  const { data: monthOverview, isLoading: isMonthLoading } = useMyMonthOverview(
    isMonthMode ? (filters.month ?? null) : null,
    isMonthMode ? year : null,
  )

  return (
    <div>
      <Title level={3}>Tiền lương</Title>

      <div className={styles.filters}>
        <Select
          className={styles.filterSelect}
          value={filters.year}
          options={YEAR_OPTIONS}
          onChange={(year) => setFilters((prev) => ({ ...prev, year }))}
        />
        <Select
          allowClear
          placeholder="Tất cả các tháng"
          className={styles.filterSelect}
          value={filters.month}
          options={MONTH_OPTIONS}
          onChange={(month) => setFilters((prev) => ({ ...prev, month }))}
        />
      </div>

      {isMonthMode ? (
        <>
          <PayrollMonthlyStats
            data={isMonthLoading ? undefined : monthOverview}
            year={year}
            month={filters.month as number}
          />
          <PayrollMonthlyCharts
            data={isMonthLoading ? undefined : monthOverview}
            year={year}
            month={filters.month as number}
          />
        </>
      ) : (
        <>
          <PayrollYearlyStats data={isYearlyLoading ? undefined : yearlyOverview} />
          <PayrollYearlyCharts data={isYearlyLoading ? undefined : yearlyOverview} />
        </>
      )}

      <PayrollTrendChart />
    </div>
  )
}
