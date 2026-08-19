import { Form, Input, message, Modal } from 'antd'
import { Button } from '@/components/ui/Button'
import { extractErrorMessage } from '@/utils'
import { useChangeMyPassword } from '../hooks/useUserMutations'

type ChangePasswordModalProps = {
  open: boolean
  onCancel: () => void
}

type ChangePasswordFormValues = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

/** Self-service "đổi mật khẩu" — opened from AccountInfo, distinct from
 * admin resetting another user's password in UserFormModal (which doesn't
 * need the current password). */
export function ChangePasswordModal({ open, onCancel }: ChangePasswordModalProps) {
  const [form] = Form.useForm<ChangePasswordFormValues>()
  const changePassword = useChangeMyPassword()

  function handleFinish(values: ChangePasswordFormValues) {
    changePassword.mutate(
      { currentPassword: values.currentPassword, newPassword: values.newPassword },
      {
        onSuccess: () => {
          message.success('Đổi mật khẩu thành công')
          form.resetFields()
          onCancel()
        },
        onError: (err) =>
          message.error(extractErrorMessage(err, 'Đổi mật khẩu thất bại. Vui lòng thử lại.')),
      },
    )
  }

  return (
    <Modal
      open={open}
      title="Đổi mật khẩu"
      onCancel={onCancel}
      footer={null}
      afterOpenChange={(isOpen) => {
        if (!isOpen) form.resetFields()
      }}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item
          label="Mật khẩu hiện tại"
          name="currentPassword"
          rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại' }]}
        >
          <Input.Password autoComplete="current-password" placeholder="••••••••" />
        </Form.Item>
        <Form.Item
          label="Mật khẩu mới"
          name="newPassword"
          rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu mới' },
            { min: 6, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' },
          ]}
        >
          <Input.Password autoComplete="new-password" placeholder="••••••••" />
        </Form.Item>
        <Form.Item
          label="Xác nhận mật khẩu mới"
          name="confirmPassword"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: 'Vui lòng xác nhận mật khẩu mới' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) return Promise.resolve()
                return Promise.reject(new Error('Mật khẩu xác nhận không khớp'))
              },
            }),
          ]}
        >
          <Input.Password autoComplete="new-password" placeholder="••••••••" />
        </Form.Item>

        <Button type="primary" htmlType="submit" loading={changePassword.isPending} block>
          Đổi mật khẩu
        </Button>
      </Form>
    </Modal>
  )
}
