import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listUsers } from '../api'
import type { UserListParams } from '../types'

export function useUsers(params: UserListParams = {}) {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => listUsers(params),
    select: (envelope) => envelope.data,
    placeholderData: keepPreviousData,
  })
}
