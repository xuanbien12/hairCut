import { Typography } from 'antd'
import type { ReactNode } from 'react'

const { Title } = Typography

/** Shared centered-card shell for auth pages (login, register, ...). */
export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-svh flex items-center justify-center bg-(--color-bg) p-[24px]">
      <div className="w-full max-w-[380px] bg-(--color-surface) border border-(--color-border) rounded-[16px] p-[32px] shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
        <Title level={3} className="text-center text-(--color-text) mb-[24px]!">
          {title}
        </Title>
        {children}
      </div>
    </div>
  )
}
