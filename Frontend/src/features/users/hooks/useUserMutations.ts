import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/useAuthStore'
import { changeMyPassword, createUser, deleteUser, updateMyProfile, updateUser } from '../api'
import type { ChangeMyPasswordPayload, UpdateMyProfilePayload, UpdateUserPayload } from '../types'

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      updateUser(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

/** Self-service profile update — refreshes the cached logged-in user (header/avatar) on success. */
export function useUpdateMyProfile() {
  const setUser = useAuthStore((state) => state.setUser)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateMyProfilePayload) => updateMyProfile(payload),
    onSuccess: (envelope) => {
      setUser(envelope.data)
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

/** Self-service password change — no cached user data changes on success (password isn't stored client-side). */
export function useChangeMyPassword() {
  return useMutation({
    mutationFn: (payload: ChangeMyPasswordPayload) => changeMyPassword(payload),
  })
}
