import type { DeliveryStatus, OrderStatus } from './types'

export const ORDER_STATUS_OPTIONS: { label: string; value: OrderStatus }[] = [
  { label: 'Chờ xử lý', value: 'pending' },
  { label: 'Đang xử lý', value: 'processing' },
  { label: 'Hoàn thành', value: 'completed' },
  { label: 'Đã hủy', value: 'cancelled' },
]

export const DELIVERY_STATUS_OPTIONS: { label: string; value: DeliveryStatus }[] = [
  { label: 'Chờ giao', value: 'pending' },
  { label: 'Đang giao', value: 'shipped' },
  { label: 'Đã giao', value: 'delivered' },
  { label: 'Giao thất bại', value: 'failed' },
]

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'default',
  processing: 'blue',
  completed: 'green',
  cancelled: 'red',
}

export const DELIVERY_STATUS_COLORS: Record<DeliveryStatus, string> = {
  pending: 'default',
  shipped: 'blue',
  delivered: 'green',
  failed: 'red',
}
