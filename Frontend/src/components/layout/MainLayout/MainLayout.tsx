import { Layout, Space } from 'antd'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useLogout } from '@/features/auth/hooks/useLogout'
import { getRoleHomePath } from '@/features/auth/roleHomePath'
import { useAuthStore } from '@/store/useAuthStore'

const { Header, Content, Footer } = Layout

const NAV_LINK_CLASS =
  'text-(--color-text) font-medium transition-colors duration-150 ease-in-out hover:text-(--color-primary)'

/**
 * Shared page shell (header/content/footer). Every page should render inside this.
 * The theme switcher is NOT rendered here — it's a global floating widget
 * mounted once at the app root (see App.tsx) so it appears on every page.
 */
export function MainLayout({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user)
  const logout = useLogout()

  return (
    <Layout className="min-h-svh bg-(--color-bg)">
      <Header className="sticky top-0 z-100 flex items-center justify-between gap-[16px] h-[68px] bg-(--color-surface) border-b border-(--color-border) px-[24px] backdrop-blur-[8px]">
        <Link to="/" className="font-bold text-[22px] tracking-[-0.3px] text-(--color-text)">
          Bán Tóc
        </Link>

        <Space size="large">
          {user ? (
            <>
              <Link to={getRoleHomePath(user.role)} className={NAV_LINK_CLASS}>
                {user.role === 'admin' ? 'Quản lý người dùng' : 'Khu vực làm việc'}
              </Link>
              <Link to="/account" className={NAV_LINK_CLASS}>
                {user.fullName}
              </Link>
              <Button size="small" onClick={logout}>
                Đăng xuất
              </Button>
            </>
          ) : (
            <Link to="/login" className={NAV_LINK_CLASS}>
              Đăng nhập
            </Link>
          )}
        </Space>
      </Header>
      <Content className="py-[48px] px-[24px] max-w-[1080px] mx-auto w-full box-border">
        {children}
      </Content>
      <Footer className="text-center text-(--color-text-muted) bg-(--color-surface) border-t border-(--color-border)">
        © {new Date().getFullYear()} Bán Tóc
      </Footer>
    </Layout>
  )
}
