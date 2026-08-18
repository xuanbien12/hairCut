import { UserSwitchOutlined } from '@ant-design/icons'
import { Outlet } from 'react-router-dom'
import { DashboardShell } from '@/components/layout/DashboardShell'

const NAV_ITEMS = [{ key: '/admin', label: 'Quản lý người dùng', icon: <UserSwitchOutlined /> }]

/** Shell cho khu vực admin (role admin): sidebar nav + content outlet, dùng chung DashboardShell. */
export function AdminLayout() {
  return (
    <DashboardShell brandTo="/admin" pageTitle="Quản trị" navItems={NAV_ITEMS}>
      <Outlet />
    </DashboardShell>
  )
}
