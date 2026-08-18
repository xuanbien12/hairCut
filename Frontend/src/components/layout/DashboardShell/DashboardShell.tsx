import { LogoutOutlined, UserOutlined } from '@ant-design/icons'
import { Avatar, Dropdown, Layout, Menu } from 'antd'
import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AccountInfoModal } from '@/components/common/AccountInfoModal'
import { useLogout } from '@/features/auth/hooks/useLogout'
import { useAuthStore } from '@/store/useAuthStore'

const { Sider, Header, Content } = Layout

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
 * Shared shell for management screens (AdminLayout, StaffLayout): sidebar
 * tối cố định (antd Sider/Menu theme="dark") bất kể theme sáng/tối của nội
 * dung — kiểu layout TailAdmin/PlainAdmin. Content vẫn theo var(--color-bg)
 * nên tự sáng ở theme Trắng/Hồng, tự tối ở theme Đen.
 */
export function DashboardShell({ brandTo, pageTitle, navItems, children }: DashboardShellProps) {
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const logout = useLogout()
  const [accountModalOpen, setAccountModalOpen] = useState(false)

  return (
    <Layout className="min-h-svh">
      <Sider
        theme="dark"
        width={230}
        className="border-r border-white/6"
        breakpoint="lg"
        collapsedWidth={0}
      >
        <div className="h-[64px] flex items-center px-[24px] font-bold text-[18px] text-white/92">
          <Link to={brandTo} className="text-inherit">
            Bán Tóc
          </Link>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          className="border-e-0!"
          items={navItems.map((item) => ({
            key: item.key,
            icon: item.icon,
            label: <Link to={item.key}>{item.label}</Link>,
          }))}
        />
      </Sider>
      <Layout>
        <Header className="sticky top-0 z-100 flex items-center justify-between gap-[16px] h-[64px] bg-(--color-surface) border-b border-(--color-border) px-[24px]">
          <span className="font-semibold text-[16px] text-(--color-text)">{pageTitle}</span>
          <Dropdown
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items: [
                {
                  key: 'account',
                  icon: <UserOutlined />,
                  label: 'Cập nhật thông tin',
                  onClick: () => setAccountModalOpen(true),
                },
                { type: 'divider' },
                {
                  key: 'logout',
                  icon: <LogoutOutlined />,
                  label: 'Đăng xuất',
                  danger: true,
                  onClick: logout,
                },
              ],
            }}
          >
            <button
              type="button"
              className="flex items-center gap-[10px] py-[4px] pr-[8px] pl-[4px] rounded-full border border-transparent bg-transparent cursor-pointer transition-[border-color,background-color] duration-150 ease-in-out hover:border-(--color-border) hover:bg-(--color-bg)"
            >
              <Avatar size={32} src={user?.avatar || undefined} icon={<UserOutlined />} />
              <span className="text-(--color-text-muted) font-medium">{user?.fullName}</span>
            </button>
          </Dropdown>
        </Header>
        <Content className="p-[24px] bg-(--color-bg)">{children}</Content>
      </Layout>

      <AccountInfoModal open={accountModalOpen} onClose={() => setAccountModalOpen(false)} />
    </Layout>
  )
}
