import { AccountInfo } from '@/components/common/AccountInfo'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/Button'
import { useLogout } from '@/features/auth/hooks/useLogout'
import { useAuthStore } from '@/store/useAuthStore'

export function Account() {
  const user = useAuthStore((state) => state.user)
  const logout = useLogout()

  if (!user) return null

  return (
    <MainLayout>
      <div className="max-w-[560px] mx-auto text-left">
        <AccountInfo />

        <Button danger onClick={logout} className="w-full mt-[24px]">
          Đăng xuất
        </Button>
      </div>
    </MainLayout>
  )
}
