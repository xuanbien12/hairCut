import { Form, InputNumber, Modal, Select } from 'antd'
import { useEffect } from 'react'

export type SalaryConfigFormValues = {
  baseSalary: number
  fromMonth: number
  toMonth: number
  year: number
}

type SalaryConfigFormModalProps = {
  open: boolean
  loading?: boolean
  onCancel: () => void
  onSubmit: (values: SalaryConfigFormValues) => void
}

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({ label: `Tháng ${i + 1}`, value: i + 1 }))
const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const year = CURRENT_YEAR - 1 + i
  return { label: `Năm ${year}`, value: year }
})

/** Form tự cấu hình lương cơ bản của chính mình, áp dụng cho 1 khoảng tháng
 * trong cùng 1 năm — submit sẽ được page cha khai triển thành mảng `periods`
 * rồi gọi POST /salary-configs/me/bulk (xem docApi/salary-config.md). */
export function SalaryConfigFormModal({ open, loading, onCancel, onSubmit }: SalaryConfigFormModalProps) {
  const [form] = Form.useForm<SalaryConfigFormValues>()

  useEffect(() => {
    if (!open) return
    form.setFieldsValue({
      year: CURRENT_YEAR,
      fromMonth: new Date().getMonth() + 1,
      toMonth: new Date().getMonth() + 1,
    })
  }, [open, form])

  return (
    <Modal
      open={open}
      title="Cấu hình lương cơ bản của tôi"
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText="Lưu"
      cancelText="Hủy"
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item
          label="Lương cơ bản (VNĐ)"
          name="baseSalary"
          rules={[{ required: true, message: 'Vui lòng nhập lương cơ bản' }]}
        >
          <InputNumber<number>
            min={0}
            step={100000}
            style={{ width: '100%' }}
            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => Number(value?.replace(/,/g, '') ?? 0)}
            placeholder="0"
          />
        </Form.Item>

        <Form.Item label="Năm" name="year" rules={[{ required: true }]}>
          <Select options={YEAR_OPTIONS} />
        </Form.Item>

        <Form.Item label="Từ tháng" name="fromMonth" rules={[{ required: true }]}>
          <Select options={MONTH_OPTIONS} />
        </Form.Item>

        <Form.Item label="Đến tháng" name="toMonth" rules={[{ required: true }]}>
          <Select options={MONTH_OPTIONS} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
