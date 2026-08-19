import { ConfigProvider, Typography } from 'antd'
import type { ReactNode } from 'react'
import bgLogin from '@/assets/bg-login.png'

const { Title } = Typography

// Hồng nhấn giống theme "Hồng" của app (xem src/styles/theme.css) — dùng cứng
// ở đây vì màn đăng nhập chưa vào app nên chưa có ThemeSwitcher để đổi theo.
const PINK_ACCENT = '#ec4899'

/** Shared card shell for auth pages (login, register, ...), đặt lệch phải
 * theo layout ảnh nền bg-login.png. Tự tint tông hồng (thẻ + input + nút)
 * khớp ảnh nền, độc lập với theme trắng/hồng/đen của app (màn này chưa đăng
 * nhập nên chưa áp theme được). */
export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      className="relative min-h-svh flex items-center justify-end bg-(--color-bg) bg-cover bg-center p-[24px] pr-[10%]"
      style={{ backgroundImage: `url(${bgLogin})` }}
    >
      <div
        className="relative w-full max-w-[380px] rounded-[16px] p-[32px] shadow-[0_8px_32px_rgba(236,72,153,0.25)]"
        style={{ background: '#fff0f6', border: '1px solid #f6c6dc' }}
      >
        <Title level={3} className="text-center mb-[24px]!" style={{ color: '#9d174d' }}>
          {title}
        </Title>
        <ConfigProvider theme={{ token: { colorPrimary: PINK_ACCENT } }}>{children}</ConfigProvider>
      </div>
    </div>
  )
}
