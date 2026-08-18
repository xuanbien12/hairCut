import { Result } from 'antd'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function Forbidden() {
  return (
    <Result
      status="403"
      title="403"
      subTitle="Bạn không có quyền truy cập trang này."
      extra={
        <Link to="/">
          <Button type="primary">Về trang chủ</Button>
        </Link>
      }
    />
  )
}
