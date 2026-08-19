import type { StatusPillColor } from './components/StatusPillSelect'
import type { DeliveryStatus, OrderStatus } from './types'

export const ORDER_STATUS_OPTIONS: { label: string; value: OrderStatus }[] = [
  { label: 'Chờ xử lý', value: 'pending' },
  { label: 'Đang xử lý', value: 'processing' },
  { label: 'Hoàn thành', value: 'completed' },
  { label: 'Đã hủy', value: 'cancelled' },
]

/** Dùng cho filter "Trạng thái đơn" ở trang danh sách — bỏ "Chờ xử lý" vì đơn
 * mới tạo không còn dừng ở trạng thái này nữa (xem createOrder() ở
 * Backend/src/services/order.service.js). Đổi trạng thái từng đơn (Orders.tsx
 * cột "Trạng thái đơn") vẫn dùng ORDER_STATUS_OPTIONS đầy đủ — vài đơn cũ có
 * thể vẫn đang ở "pending", cần hiển thị/sửa được bình thường. */
export const ORDER_STATUS_FILTER_OPTIONS = ORDER_STATUS_OPTIONS.filter(
  (option) => option.value !== 'pending',
)

export const DELIVERY_STATUS_OPTIONS: { label: string; value: DeliveryStatus }[] = [
  { label: 'Chờ giao', value: 'pending' },
  { label: 'Đang giao', value: 'shipped' },
  { label: 'Đã giao', value: 'delivered' },
  { label: 'Giao thất bại', value: 'failed' },
]

export const ORDER_STATUS_COLORS: Record<OrderStatus, StatusPillColor> = {
  pending: 'default',
  processing: 'blue',
  completed: 'green',
  cancelled: 'red',
}

export const DELIVERY_STATUS_COLORS: Record<DeliveryStatus, StatusPillColor> = {
  pending: 'default',
  shipped: 'blue',
  delivered: 'green',
  failed: 'red',
}
