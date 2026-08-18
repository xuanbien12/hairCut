import { useMutation } from '@tanstack/react-query'
import { tokenStorage } from '@/services/tokenStorage'
import { useAuthStore } from '@/store/useAuthStore'
import { login } from '../api'

export function useLogin() {
  const setUser = useAuthStore((state) => state.setUser)

  return useMutation({
    mutationFn: login,
    onSuccess: (envelope) => {
      tokenStorage.setAccessToken(envelope.data.accessToken)
      tokenStorage.setRefreshToken(envelope.data.refreshToken)
      setUser(envelope.data.user)
    },
  })
}
