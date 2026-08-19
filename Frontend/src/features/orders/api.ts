import { axiosClient } from '@/services/axiosClient'
import type { ApiEnvelope } from '@/types'
import type {
  CreateOrderPayload,
  Order,
  OrderDashboardSummary,
  OrderListParams,
  OrderListResult,
  RevenueByMonth,
  RevenueBySalesperson,
  RevenueSummary,
  UpdateOrderPayload,
} from './types'

export function listOrders(params: OrderListParams = {}) {
  return axiosClient.get<ApiEnvelope<OrderListResult>, ApiEnvelope<OrderListResult>>('/orders', {
    params,
  })
}

export function getOrderById(id: string) {
  return axiosClient.get<ApiEnvelope<Order>, ApiEnvelope<Order>>(`/orders/${id}`)
}

export function createOrder(payload: CreateOrderPayload) {
  return axiosClient.post<ApiEnvelope<Order>, ApiEnvelope<Order>>('/orders', payload)
}

export function updateOrder(id: string, payload: UpdateOrderPayload) {
  return axiosClient.patch<ApiEnvelope<Order>, ApiEnvelope<Order>>(`/orders/${id}`, payload)
}

export function updateStatus(id: string, status: Order['status']) {
  return axiosClient.patch<ApiEnvelope<Order>, ApiEnvelope<Order>>(`/orders/${id}/status`, {
    status,
  })
}

export function updateDeliveryStatus(id: string, deliveryStatus: Order['deliveryStatus']) {
  return axiosClient.patch<ApiEnvelope<Order>, ApiEnvelope<Order>>(`/orders/${id}/delivery-status`, {
    deliveryStatus,
  })
}

export function updatePayment(id: string, paidAmount: number) {
  return axiosClient.patch<ApiEnvelope<Order>, ApiEnvelope<Order>>(`/orders/${id}/payment`, {
    paidAmount,
  })
}

/** Admin-only trên backend — trả 403 nếu gọi bằng token role "user". */
export function deleteOrder(id: string) {
  return axiosClient.delete<ApiEnvelope<null>, ApiEnvelope<null>>(`/orders/${id}`)
}

export function getUnpaidOrders() {
  return axiosClient.get<ApiEnvelope<Order[]>, ApiEnvelope<Order[]>>('/orders/reports/unpaid')
}

/** Admin-only trên backend — trả 403 nếu gọi bằng token role "user". */
export function getRevenueSummary() {
  return axiosClient.get<ApiEnvelope<RevenueSummary>, ApiEnvelope<RevenueSummary>>(
    '/orders/reports/revenue',
  )
}

/** Admin-only trên backend — trả 403 nếu gọi bằng token role "user". */
export function getRevenueByMonth() {
  return axiosClient.get<ApiEnvelope<RevenueByMonth[]>, ApiEnvelope<RevenueByMonth[]>>(
    '/orders/reports/revenue-by-month',
  )
}

/** Admin-only trên backend — trả 403 nếu gọi bằng token role "user". */
export function getRevenueBySalesperson() {
  return axiosClient.get<ApiEnvelope<RevenueBySalesperson[]>, ApiEnvelope<RevenueBySalesperson[]>>(
    '/orders/reports/revenue-by-salesperson',
  )
}

/** Không giới hạn admin — dùng cho trang Dashboard nhân viên. `month` optional. */
export function getOrderDashboardSummary(year: number, month?: number) {
  return axiosClient.get<ApiEnvelope<OrderDashboardSummary>, ApiEnvelope<OrderDashboardSummary>>(
    '/orders/reports/dashboard-summary',
    { params: { year, month } },
  )
}
