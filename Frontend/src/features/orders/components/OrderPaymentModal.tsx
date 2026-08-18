import { Form, InputNumber, Modal, Typography } from 'antd'
import { useEffect } from 'react'
import { formatVND } from '@/utils'
import type { Order } from '../types'

const { Text } = Typography

type OrderPaymentFormValues = {
  paidAmount: number
}

type OrderPaymentModalProps = {
  open: boolean
  order: Order | null
  loading?: boolean
  onCancel: () => void
  onSubmit: (paidAmount: number) => void
}

/** Quick modal to update how much a customer has paid so far (tính bằng
 * USD) — server tự quy đổi VNĐ theo exchangeRate của đơn để tính lại công nợ. */
export function OrderPaymentModal({ open, order, loading, onCancel, onSubmit }: OrderPaymentModalProps) {
  const [form] = Form.useForm<OrderPaymentFormValues>()
  const watchedPaidAmount = Form.useWatch('paidAmount', form)
  const exchangeRate = order?.summary.exchangeRate ?? 0
  const balancePreview = (order?.summary.totalVND ?? 0) - (watchedPaidAmount ?? 0) * exchangeRate

  useEffect(() => {
    if (open && order) {
      form.setFieldsValue({ paidAmount: order.paidAmount })
    }
  }, [open, order, form])

  return (
    <Modal
      open={open}
      title={`Cập nhật thanh toán: ${order?.orderId ?? ''}`}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText="Lưu"
      cancelText="Hủy"
      destroyOnHidden
    >
      {order ? (
        <>
          <Text type="secondary">
            Tổng tiền đơn: <strong>{formatVND(order.summary.totalVND)}</strong> — Công nợ hiện tại:{' '}
            <strong>{formatVND(order.balance)}</strong>
          </Text>
          <Form
            form={form}
            layout="vertical"
            style={{ marginTop: 16 }}
            onFinish={(values) => onSubmit(values.paidAmount)}
          >
            <Form.Item
              label="Tổng số tiền khách đã trả (USD, tính đến hiện tại)"
              name="paidAmount"
              tooltip="Đây là tổng lũy kế đã thanh toán tính bằng USD, không phải số tiền vừa trả thêm."
              rules={[{ required: true, message: 'Vui lòng nhập số tiền đã thanh toán' }]}
              extra={
                <Text type={balancePreview > 0 ? 'danger' : 'secondary'} style={{ fontSize: 12 }}>
                  Công nợ sau khi lưu ≈ {formatVND(balancePreview)}
                </Text>
              }
            >
              <InputNumber min={0} step={0.01} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
          </Form>
        </>
      ) : null}
    </Modal>
  )
}
