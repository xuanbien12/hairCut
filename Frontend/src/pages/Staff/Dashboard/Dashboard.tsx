import { CheckCircleOutlined, CrownOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons'
import { Skeleton, Typography } from 'antd'
import type { ReactNode } from 'react'
import { useUsers } from '@/features/users/hooks/useUsers'
import styles from './Dashboard.module.css'

const { Title } = Typography

/** Màu icon cố định cho từng thẻ, không đổi theo theme — giống hệ dashboard tham khảo. */
const STAT_STYLES = {
  total: { bg: 'rgba(59, 130, 246, 0.12)', color: '#3b82f6' },
  customers: { bg: 'rgba(217, 70, 239, 0.12)', color: '#d946ef' },
  admins: { bg: 'rgba(245, 158, 11, 0.14)', color: '#f59e0b' },
  active: { bg: 'rgba(16, 185, 129, 0.14)', color: '#10b981' },
} as const

/** Each stat is a limit:1 request — only `pagination.total` is used, not `items`. */
export function Dashboard() {
  const total = useUsers({ limit: 1 })
  const customers = useUsers({ role: 'user', limit: 1 })
  const admins = useUsers({ role: 'admin', limit: 1 })
  const active = useUsers({ isActive: true, limit: 1 })

  const isLoading = total.isLoading || customers.isLoading || admins.isLoading || active.isLoading

  const stats: { key: keyof typeof STAT_STYLES; label: string; value?: number; icon: ReactNode }[] = [
    { key: 'total', label: 'Tổng người dùng', value: total.data?.pagination.total, icon: <TeamOutlined /> },
    { key: 'customers', label: 'Khách hàng', value: customers.data?.pagination.total, icon: <UserOutlined /> },
    { key: 'admins', label: 'Quản trị viên', value: admins.data?.pagination.total, icon: <CrownOutlined /> },
    { key: 'active', label: 'Đang hoạt động', value: active.data?.pagination.total, icon: <CheckCircleOutlined /> },
  ]

  return (
    <div>
      <Title level={3}>Tổng quan</Title>
      {isLoading ? (
        <Skeleton active paragraph={{ rows: 3 }} />
      ) : (
        <div className={styles.grid}>
          {stats.map((stat) => {
            const style = STAT_STYLES[stat.key]
            return (
              <div key={stat.key} className={styles.card}>
                <span className={styles.iconWrap} style={{ background: style.bg, color: style.color }}>
                  {stat.icon}
                </span>
                <div className={styles.value}>{stat.value ?? 0}</div>
                <div className={styles.label}>{stat.label}</div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
