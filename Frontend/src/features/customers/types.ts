import type { Order } from '@/features/orders/types'
import type { Pagination } from '@/types'

/** Matches Customer.toSafeObject() in the backend (Backend/src/models/customer.model.js). */
export type Customer = {
  id: string
  name: string
  phone?: string
  /** Nguồn khách (Facebook, Zalo, giới thiệu...) — lấy từ đơn hàng gần nhất lúc tạo/gán khách. */
  source?: string
  /** Điểm tích lũy — cộng = tổng tiền (USD) khi đơn hoàn thành, trừ lại nếu đơn rời khỏi hoàn thành. */
  points: number
  /** Tổng số đơn (mọi trạng thái) — chỉ có ở danh sách khách hàng (listCustomers), không có ở các endpoint khác. */
  totalOrders?: number
  /** Ngày đơn hoàn thành gần nhất, null nếu chưa có đơn nào hoàn thành — chỉ có ở danh sách khách hàng. */
  lastPurchaseAt?: string | null
  createdAt: string
  updatedAt: string
}

export type CustomerListParams = Partial<{
  page: number
  limit: number
  search: string
}>

export type CustomerListResult = {
  items: Customer[]
  pagination: Pagination
}

export type CreateCustomerPayload = {
  name: string
  phone?: string
}

export type UpdateCustomerPayload = Partial<{
  name: string
  phone: string
  source: string
}>

export type CustomerOrderStats = {
  /** Tổng số đơn (mọi trạng thái). */
  totalOrders: number
  /** Số lần mua thực tế — chỉ tính đơn đã hoàn thành. */
  completedOrders: number
  /** Tổng tiền (VNĐ) từ các đơn đã hoàn thành. */
  totalRevenue: number
  /** Điểm tích lũy hiện tại của khách. */
  totalPoints: number
  /** Ngày đơn hoàn thành gần nhất, null nếu chưa có đơn nào hoàn thành. */
  lastPurchaseAt: string | null
}

export type CustomerOrderSummary = {
  customer: Customer
  stats: CustomerOrderStats
  orders: {
    items: Order[]
    pagination: Pagination
  }
}

export type CustomerOrderSummaryParams = Partial<{
  page: number
  limit: number
  search: string
  year: number
  sort: 'total_desc' | 'total_asc'
}>

/** 1 dòng trong bảng xếp hạng "Top khách hàng" — xem GET /customers/reports/top. */
export type TopCustomerRow = {
  customerId: string
  name: string
  phone?: string
  totalOrders: number
  totalValueVND: number
  totalValueUSD: number
  lastPurchaseAt: string
}

export type TopCustomersResult = {
  totalCustomers: number
  /** Xếp theo số đơn completed nhiều nhất — "khách mua nhiều lần nhất". */
  byFrequency: TopCustomerRow[]
  /** Xếp theo tổng giá trị đơn completed lớn nhất — "khách mua đơn giá trị lớn nhất". */
  byValue: TopCustomerRow[]
}
