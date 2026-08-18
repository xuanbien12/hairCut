import type { Pagination } from '@/types'

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled'
export type DeliveryStatus = 'pending' | 'shipped' | 'delivered' | 'failed'

export type OrderItem = {
  productId?: string
  productName: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export type OrderItemInput = {
  productId?: string
  productName: string
  quantity: number
  unitPrice: number
}

export type OrderCustomer = {
  customerId?: string
  name: string
  phone?: string
  note?: string
}

export type OrderSummary = {
  subtotal: number
  /** Phí vận chuyển, tính bằng USD (giống totalUSD). */
  shipping: number
  /** Số tiền khách trả, tính bằng USD — ô nhập chính. */
  totalUSD: number
  /** Tỉ giá riêng cho đơn này (mỗi khu vực bán có thể khác nhau). */
  exchangeRate: number
  /** Server tự tính = totalUSD * exchangeRate — không nhận trực tiếp từ client. */
  totalVND: number
}

/** totalVND không có ở đây — server luôn tự tính = totalUSD * exchangeRate. */
export type OrderSummaryInput = Partial<Omit<OrderSummary, 'totalVND'>>

export type OrderSalesperson = {
  staffId: string
  name: string
}

export type OrderStatusHistoryEntry = {
  field: 'status' | 'deliveryStatus'
  value: OrderStatus | DeliveryStatus
  changedAt: string
  changedBy: { staffId: string; name: string }
}

/** Matches Order.toSafeObject() in the backend (Backend/src/models/order.model.js). */
export type Order = {
  id: string
  orderId: string
  deliveryDate?: string | null
  salesperson: OrderSalesperson
  customer: OrderCustomer
  /** Nguồn khách (Facebook, Zalo, giới thiệu...) — tùy chọn, riêng cho đơn này. */
  source?: string
  items: OrderItem[]
  summary: OrderSummary
  /** % hoa hồng nhập tay cho đơn này (0–100) — mỗi đơn có thể khác nhau. */
  commissionPercent: number
  /** Tiền hoa hồng (VNĐ) — server tự tính = (totalVND - shipping*exchangeRate) * commissionPercent / 100, không nhập trực tiếp. */
  commission: number
  status: OrderStatus
  deliveryStatus: DeliveryStatus
  /** Số tiền khách đã trả, tính bằng USD (giống totalUSD). */
  paidAmount: number
  /** Công nợ (VNĐ) — server tự tính = totalVND - paidAmount*exchangeRate. */
  balance: number
  notes?: string
  images: string[]
  /** Lịch sử đổi status/deliveryStatus, mỗi lần đổi qua API chuyên dụng là 1 bản ghi. */
  statusHistory: OrderStatusHistoryEntry[]
  createdAt: string
  updatedAt: string
}

export type OrderListParams = Partial<{
  page: number
  limit: number
  search: string
  status: OrderStatus
  deliveryStatus: DeliveryStatus
  salespersonId: string
  customerId: string
  fromDate: string
  toDate: string
}>

export type OrderListResult = {
  items: Order[]
  pagination: Pagination
}

export type CreateOrderPayload = {
  /** Bỏ trống để backend tự sinh dạng ORD-0001. */
  orderId?: string
  /** Cho phép nhập đơn quá khứ — bỏ trống thì backend dùng thời điểm hiện tại. */
  createdAt?: string
  deliveryDate?: string
  customer: OrderCustomer
  /** Nguồn khách (Facebook, Zalo, giới thiệu...) — tùy chọn. */
  source?: string
  /** Tùy chọn — form tạo/sửa đơn hiện không thu thập chi tiết từng sản phẩm. */
  items?: OrderItemInput[]
  summary?: OrderSummaryInput
  commissionPercent?: number
  paidAmount?: number
  notes?: string
  images?: string[]
  /** Chỉ admin dùng được — gán đơn cho 1 nhân viên khác thay vì chính mình. */
  salespersonId?: string
}

// status/deliveryStatus KHÔNG có ở đây — đổi qua updateStatus()/updateDeliveryStatus()
// riêng để backend luôn ghi lại statusHistory (xem api.ts).
export type UpdateOrderPayload = Partial<{
  deliveryDate: string
  customer: OrderCustomer
  source: string
  items: OrderItemInput[]
  summary: OrderSummaryInput
  commissionPercent: number
  notes: string
  images: string[]
}>

export type RevenueSummary = {
  totalRevenue: number
  totalCommission: number
  orderCount: number
}

export type RevenueByMonth = {
  _id: string
  totalRevenue: number
  totalCommission: number
  orderCount: number
}

export type RevenueBySalesperson = {
  _id: string
  salespersonName: string
  totalRevenue: number
  totalCommission: number
  orderCount: number
}
