import { Alert, Form, Input } from 'antd'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { extractErrorMessage } from '@/utils'
import { useLogin } from '../hooks/useLogin'
import { getRoleHomePath } from '../roleHomePath'
import type { LoginPayload } from '../types'

export function LoginForm() {
  const navigate = useNavigate()
  const { mutate, isPending, error } = useLogin()

  function handleFinish(values: LoginPayload) {
    mutate(values, {
      onSuccess: (envelope) => navigate(getRoleHomePath(envelope.data.user.role)),
    })
  }

  return (
    <Form layout="vertical" onFinish={handleFinish} disabled={isPending}>
      {error && (
        <Form.Item>
          <Alert
            type="error"
            showIcon
            message="Đăng nhập thất bại"
            description={extractErrorMessage(error, 'Sai tên đăng nhập/email hoặc mật khẩu.')}
          />
        </Form.Item>
      )}

      <Form.Item
        label="Tên đăng nhập hoặc email"
        name="identifier"
        rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập hoặc email' }]}
      >
        <Input size="large" autoComplete="username" placeholder="username hoặc email" />
      </Form.Item>

      <Form.Item
        label="Mật khẩu"
        name="password"
        rules={[
          { required: true, message: 'Vui lòng nhập mật khẩu' },
          { min: 6, message: 'Mật khẩu tối thiểu 6 ký tự' },
        ]}
      >
        <Input.Password size="large" autoComplete="current-password" placeholder="••••••••" />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" size="large" block loading={isPending}>
          Đăng nhập
        </Button>
      </Form.Item>
    </Form>
  )
}
