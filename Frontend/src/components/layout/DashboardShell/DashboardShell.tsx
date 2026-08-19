import { Layout, Menu } from 'antd'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import styles from './DashboardShell.module.css'

const { Sider, Content } = Layout

export type DashboardNavItem = {
  key: string
  label: string
  icon: ReactNode
}

type DashboardShellProps = {
  brandTo: string
  pageTitle: string
  navItems: DashboardNavItem[]
  children: ReactNode
}

/**
 * Shared shell for management screens (AdminLayout, StaffLayout). Sidebar +
 * header follow the app's current theme (--color-bg/--color-text/...) thay
 * vì cố định 1 màu tối riêng — nền sidebar/header trùng --color-bg, menu
 * item active là 1 pill nhạt màu primary (--color-primary-soft), tự đổi
 * theo cả 3 theme (Trắng/Hồng/Đen). Content dùng --color-surface làm nền
 * "canvas" để các card/table bên trong (nền --color-bg) nổi bật lên. Header
 * dùng chung AppHeader (cũng được MainLayout tái sử dụng).
 */
export function DashboardShell({ brandTo, pageTitle, navItems, children }: DashboardShellProps) {
  const location = useLocation()

  return (
    <Layout className="min-h-svh">
      <Sider
        width={280}
        breakpoint="lg"
        collapsedWidth={0}
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'auto',
          background: 'var(--color-bg)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          className="h-[64px] flex items-center px-[24px] font-bold text-[19px] shrink-0"
          style={{ color: 'var(--color-text)' }}
        >
          <Link to={brandTo} className="text-inherit">
            Quản lý bán tóc
          </Link>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          className={`border-e-0! px-[12px]! flex-1 ${styles.sidebarMenu}`}
          style={{ background: 'transparent' }}
          items={navItems.map((item) => ({
            key: item.key,
            icon: <span className={styles.navIconWrap}>{item.icon}</span>,
            label: <Link to={item.key}>{item.label}</Link>,
          }))}
        />
      </Sider>
      <Layout>
        <AppHeader pageTitle={pageTitle} />
        <Content className="p-[24px] bg-(--color-surface)">
          <div className="p-[24px] rounded-[16px] border border-(--color-border) bg-(--color-bg) shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
