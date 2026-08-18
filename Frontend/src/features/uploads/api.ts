import { axiosClient } from '@/services/axiosClient'
import type { ApiEnvelope } from '@/types'

export function uploadImage(file: File) {
  const formData = new FormData()
  formData.append('image', file)
  return axiosClient.post<ApiEnvelope<{ url: string }>, ApiEnvelope<{ url: string }>>(
    '/uploads/image',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  )
}
