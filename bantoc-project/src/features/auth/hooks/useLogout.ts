import { useNavigate } from 'react-router-dom'
import { tokenStorage } from '@/services/tokenStorage'
import { useAuthStore } from '@/store/useAuthStore'

export function useLogout() {
  const navigate = useNavigate()
  const clearUser = useAuthStore((state) => state.clearUser)

  return () => {
    tokenStorage.clear()
    clearUser()
    navigate('/login')
  }
}
