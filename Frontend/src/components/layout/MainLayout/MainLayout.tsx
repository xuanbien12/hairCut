import { Layout } from 'antd'
import type { ReactNode } from 'react'
import { AppHeader } from '@/components/layout/AppHeader'

const { Content, Footer } = Layout

/**
 * Shared page shell (header/content/footer). Every page should render inside this.
 * The theme switcher is NOT rendered here — it's a global floating widget
 * mounted once at the app root (see App.tsx) so it appears on every page.
 * Header dùng chung AppHeader (cũng được DashboardShell tái sử dụng) —
 * tự hiện avatar/dropdown tài khoản khi đã đăng nhập, hoặc "Đăng nhập" khi chưa.
 */
export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <Layout className="min-h-svh bg-(--color-bg)">
      <AppHeader brand={{ to: '/', label: 'Bán Tóc' }} />
      <Content className="py-[48px] px-[24px] max-w-[1080px] mx-auto w-full box-border">
        {children}
      </Content>
      <Footer className="text-center text-(--color-text-muted) bg-(--color-surface) border-t border-(--color-border)">
        © {new Date().getFullYear()} Bán Tóc
      </Footer>
    </Layout>
  )
}
