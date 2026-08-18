import {
  DashboardOutlined,
  DollarOutlined,
  SettingOutlined,
  ShoppingOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { Outlet } from 'react-router-dom'
import { DashboardShell } from '@/components/layout/DashboardShell'

const NAV_ITEMS = [
  { key: '/staff', label: 'Dashboard', icon: <DashboardOutlined /> },
  { key: '/staff/orders', label: 'Đơn hàng', icon: <ShoppingOutlined /> },
  { key: '/staff/customers', label: 'Khách hàng', icon: <TeamOutlined /> },
  { key: '/staff/salary', label: 'Tiền lương', icon: <DollarOutlined /> },
  { key: '/staff/salary-config', label: 'Cấu hình lương', icon: <SettingOutlined /> },
]

/** Shell for the staff panel (role "user"): sidebar nav + content outlet, dùng chung DashboardShell. */
export function StaffLayout() {
  return (
    <DashboardShell brandTo="/staff" pageTitle="Khu vực làm việc" navItems={NAV_ITEMS}>
      <Outlet />
    </DashboardShell>
  )
}
