import { Alert, Descriptions, Modal, Skeleton, Table, Tag, Typography } from 'antd'
import { useMyMonthOverview } from '@/features/payroll/hooks/useMyMonthOverview'
import type { PayrollOrderSummary } from '@/features/payroll/types'
import { formatVND } from '@/utils'
import styles from './PayrollMonthDetail.module.css'

const { Title } = Typography

type PayrollMonthDetailProps = {
  open: boolean
  month: number | null
  year: number | null
  onClose: () => void
}

const ORDER_COLUMNS = [
  { title: 'Mã đơn', dataIndex: 'orderId', key: 'orderId' },
  {
    title: 'Khách hàng',
    key: 'customer',
    render: (_: unknown, record: PayrollOrderSummary) =>
      record.customer.phone ? `${record.customer.name} (${record.customer.phone})` : record.customer.name,
  },
  {
    title: 'Giá trị',
    dataIndex: ['summary', 'totalVND'],
    key: 'totalVND',
    render: (value: number) => formatVND(value),
  },
  {
    title: 'Hoa hồng',
    dataIndex: 'commission',
    key: 'commission',
    render: (value: number) => formatVND(value),
  },
  {
    title: 'Ngày tạo',
    dataIndex: 'createdAt',
    key: 'createdAt',
    render: (value: string) => new Date(value).toLocaleDateString('vi-VN'),
  },
]

/** Detail view opened by clicking a month row in the Salary table — recap
 * stats + the payroll record + the completed orders behind that month's
 * numbers (see docApi/salary.md §2, GET /payrolls/me/overview). */
export function PayrollMonthDetail({ open, month, year, onClose }: PayrollMonthDetailProps) {
  const { data, isLoading } = useMyMonthOverview(open ? month : null, open ? year : null)

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={720}
      title={month && year ? `Chi tiết lương tháng ${month}/${year}` : 'Chi tiết lương'}
    >
      {isLoading || !data ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : (
        <>
          <div className={styles.statGrid}>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Tổng lương</div>
              <div className={styles.statValue}>{formatVND(data.overview.netSalary)}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Lương cơ bản</div>
              <div className={styles.statValue}>{formatVND(data.overview.baseSalary)}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Tổng đơn hàng</div>
              <div className={styles.statValue}>{data.overview.totalOrders}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Tổng khách hàng</div>
              <div className={styles.statValue}>{data.overview.totalCustomers}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Tổng giá trị đơn hàng</div>
              <div className={styles.statValue}>{formatVND(data.overview.totalOrderValue)}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Tổng hoa hồng</div>
              <div className={styles.statValue}>{formatVND(data.overview.totalCommission)}</div>
            </div>
          </div>

          {data.payroll ? (
            <Descriptions bordered column={2} size="small" className={styles.descriptions}>
              <Descriptions.Item label="Hoa hồng (lúc tạo bảng lương)">
                {formatVND(data.payroll.commission)}
              </Descriptions.Item>
              <Descriptions.Item label="Thưởng">{formatVND(data.payroll.bonus)}</Descriptions.Item>
              <Descriptions.Item label="Khấu trừ">{formatVND(data.payroll.deduction)}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={data.payroll.isPaid ? 'green' : 'orange'}>
                  {data.payroll.isPaid ? 'Đã trả' : 'Chưa trả'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Ngày trả">
                {data.payroll.paidAt ? new Date(data.payroll.paidAt).toLocaleDateString('vi-VN') : '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Ghi chú" span={2}>
                {data.payroll.note || '—'}
              </Descriptions.Item>
            </Descriptions>
          ) : (
            <Alert
              type="info"
              showIcon
              message="Chưa có bảng lương cho tháng này"
              className={styles.descriptions}
            />
          )}

          <Title level={5}>Đơn hàng hoàn tất trong tháng</Title>
          <Table
            rowKey="id"
            size="small"
            columns={ORDER_COLUMNS}
            dataSource={data.orders}
            pagination={false}
          />
        </>
      )}
    </Modal>
  )
}
