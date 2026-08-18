import { Col, Form, Input, Modal, Row } from 'antd'
import { useEffect } from 'react'
import type { Customer } from '../types'

export type CustomerFormValues = {
  name: string
  phone?: string
  source?: string
}

type CustomerFormModalProps = {
  open: boolean
  mode: 'create' | 'edit'
  initialCustomer?: Customer | null
  loading?: boolean
  onCancel: () => void
  onSubmit: (values: CustomerFormValues) => void
}

/** Shared create/edit modal for the real Customer entity (khách mua hàng,
 * gắn với order.customer.customerId) — khác với UserFormModal (tài khoản
 * đăng nhập admin/nhân viên). */
export function CustomerFormModal({
  open,
  mode,
  initialCustomer,
  loading,
  onCancel,
  onSubmit,
}: CustomerFormModalProps) {
  const [form] = Form.useForm<CustomerFormValues>()

  useEffect(() => {
    if (!open) return
    form.setFieldsValue(
      initialCustomer
        ? { name: initialCustomer.name, phone: initialCustomer.phone, source: initialCustomer.source }
        : { name: '', phone: '', source: '' },
    )
  }, [open, initialCustomer, form])

  return (
    <Modal
      open={open}
      title={mode === 'create' ? 'Thêm khách hàng' : `Sửa khách hàng: ${initialCustomer?.name}`}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText={mode === 'create' ? 'Tạo mới' : 'Lưu thay đổi'}
      cancelText="Hủy"
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              label="Tên khách hàng"
              name="name"
              rules={[{ required: true, message: 'Vui lòng nhập tên khách hàng' }]}
            >
              <Input placeholder="Nguyễn Văn A" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Số điện thoại" name="phone">
              <Input placeholder="09xxxxxxxx" />
            </Form.Item>
          </Col>
          <Col span={mode === 'edit' ? 12 : 24}>
            <Form.Item label="Nguồn khách" name="source">
              <Input placeholder="Facebook, Zalo, giới thiệu..." />
            </Form.Item>
          </Col>
          {mode === 'edit' ? (
            <Col span={12}>
              <Form.Item label="Điểm tích lũy">
                <Input readOnly value={`${(initialCustomer?.points ?? 0).toLocaleString('vi-VN')} điểm`} />
              </Form.Item>
            </Col>
          ) : null}
        </Row>
      </Form>
    </Modal>
  )
}
