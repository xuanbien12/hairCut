import { Select, Table, Tag, Typography } from 'antd'
import { useState } from 'react'
import { useMyPayrolls } from '@/features/payroll/hooks/useMyPayrolls'
import type { Payroll, PayrollListParams } from '@/features/payroll/types'
import { formatVND } from '@/utils'
import { PayrollMonthDetail } from './PayrollMonthDetail'
import styles from './Salary.module.css'

const { Title } = Typography

const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const year = CURRENT_YEAR - i
  return { label: `Năm ${year}`, value: year }
})

const COLUMNS = [
  {
    title: 'Kỳ lương',
    key: 'period',
    render: (_: unknown, record: Payroll) => `Tháng ${record.month}/${record.year}`,
  },
  { title: 'Lương cơ bản', dataIndex: 'baseSalary', key: 'baseSalary', render: formatVND },
  { title: 'Hoa hồng', dataIndex: 'commission', key: 'commission', render: formatVND },
  { title: 'Thưởng', dataIndex: 'bonus', key: 'bonus', render: formatVND },
  { title: 'Khấu trừ', dataIndex: 'deduction', key: 'deduction', render: formatVND },
  {
    title: 'Thực lãnh',
    dataIndex: 'netSalary',
    key: 'netSalary',
    render: (value: number) => <strong>{formatVND(value)}</strong>,
  },
  {
    title: 'Trạng thái',
    dataIndex: 'isPaid',
    key: 'isPaid',
    render: (isPaid: boolean) => (
      <Tag color={isPaid ? 'green' : 'orange'}>{isPaid ? 'Đã trả' : 'Chưa trả'}</Tag>
    ),
  },
  {
    title: 'Ngày trả',
    dataIndex: 'paidAt',
    key: 'paidAt',
    render: (paidAt: string | null) => (paidAt ? new Date(paidAt).toLocaleDateString('vi-VN') : '—'),
  },
  {
    title: 'Ghi chú',
    dataIndex: 'note',
    key: 'note',
    render: (note?: string) => note || '—',
  },
]

/** Staff's own salary history, read from GET /payrolls/me (see docApi/salary.md). */
export function Salary() {
  const [filters, setFilters] = useState<PayrollListParams>({
    year: CURRENT_YEAR,
    page: 1,
    limit: 12,
  })
  const { data, isLoading, isFetching } = useMyPayrolls(filters)
  const [selected, setSelected] = useState<{ month: number; year: number } | null>(null)

  return (
    <div>
      <Title level={3}>Tiền lương</Title>

      <Select
        className={styles.yearSelect}
        value={filters.year}
        options={YEAR_OPTIONS}
        onChange={(year) => setFilters((prev) => ({ ...prev, year, page: 1 }))}
      />

      <Table
        rowKey="id"
        columns={COLUMNS}
        dataSource={data?.items}
        loading={isLoading || isFetching}
        onRow={(record: Payroll) => ({
          className: styles.clickableRow,
          onClick: () => setSelected({ month: record.month, year: record.year }),
        })}
        pagination={{
          current: data?.pagination.page ?? filters.page,
          pageSize: data?.pagination.limit ?? filters.limit,
          total: data?.pagination.total,
          onChange: (page, pageSize) => setFilters((prev) => ({ ...prev, page, limit: pageSize })),
        }}
      />

      <PayrollMonthDetail
        open={selected !== null}
        month={selected?.month ?? null}
        year={selected?.year ?? null}
        onClose={() => setSelected(null)}
      />
    </div>
  )
}
