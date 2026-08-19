import { useQuery } from '@tanstack/react-query'
import { getCustomerById } from '../api'

/** Luôn lấy dữ liệu khách hàng mới nhất (đặc biệt là `points`) theo id — dùng
 * khi cần biết số điểm hiện có thật sự, thay vì dùng lại giá trị đã cache từ
 * lúc tìm kiếm/chọn khách trước đó (có thể đã cũ). */
export function useCustomer(id: string | undefined) {
  return useQuery({
    queryKey: ['customers', id],
    queryFn: () => getCustomerById(id!),
    select: (envelope) => envelope.data,
    enabled: !!id,
  })
}
