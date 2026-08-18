import { Col, Form, Input, Modal, Radio, Row, Switch } from 'antd'
import { useEffect } from 'react'
import type { User } from '../types'

export type UserFormValues = {
  username: string
  fullName: string
  email: string
  password?: string
  role: 'user' | 'admin'
  isActive: boolean
}

type UserFormModalProps = {
  open: boolean
  mode: 'create' | 'edit'
  initialUser?: User | null
  loading?: boolean
  onCancel: () => void
  onSubmit: (values: UserFormValues) => void
}

/** Shared create/edit modal for admin user management. */
export function UserFormModal({
  open,
  mode,
  initialUser,
  loading,
  onCancel,
  onSubmit,
}: UserFormModalProps) {
  const [form] = Form.useForm<UserFormValues>()

  useEffect(() => {
    if (!open) return
    form.setFieldsValue(
      initialUser
        ? {
            username: initialUser.username,
            fullName: initialUser.fullName,
            email: initialUser.email,
            role: initialUser.role,
            isActive: initialUser.isActive,
            password: undefined,
          }
        : { role: 'user', isActive: true },
    )
  }, [open, initialUser, form])

  return (
    <Modal
      open={open}
      title={mode === 'create' ? 'Thêm người dùng' : `Sửa người dùng: ${initialUser?.username}`}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText={mode === 'create' ? 'Tạo mới' : 'Lưu thay đổi'}
      cancelText="Hủy"
      destroyOnHidden
      width={560}
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Tên đăng nhập"
              name="username"
              rules={[
                { required: true, message: 'Vui lòng nhập tên đăng nhập' },
                { min: 3, max: 30, message: 'Tên đăng nhập phải từ 3-30 ký tự' },
              ]}
            >
              <Input placeholder="username" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Họ và tên"
              name="fullName"
              rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
            >
              <Input placeholder="Nguyễn Văn A" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Email"
              name="email"
              rules={[{ required: true, type: 'email', message: 'Email không hợp lệ' }]}
            >
              <Input placeholder="you@example.com" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label={mode === 'create' ? 'Mật khẩu' : 'Mật khẩu mới (bỏ trống nếu không đổi)'}
              name="password"
              rules={
                mode === 'create'
                  ? [
                      { required: true, message: 'Vui lòng nhập mật khẩu' },
                      { min: 6, message: 'Mật khẩu tối thiểu 6 ký tự' },
                    ]
                  : [{ min: 6, message: 'Mật khẩu tối thiểu 6 ký tự' }]
              }
            >
              <Input.Password placeholder="••••••••" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item label="Kích hoạt tài khoản" name="isActive" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Vai trò" name="role" rules={[{ required: true }]}>
          <Radio.Group optionType="button" buttonStyle="outline">
            <Radio.Button value="user">Khách hàng</Radio.Button>
            <Radio.Button value="admin">Quản trị viên</Radio.Button>
          </Radio.Group>
        </Form.Item>
      </Form>
    </Modal>
  )
}
