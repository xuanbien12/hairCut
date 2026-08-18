import { UserOutlined } from '@ant-design/icons'
import { Avatar, Descriptions, Tag, Typography } from 'antd'
import { useAuthStore } from '@/store/useAuthStore'

const { Title } = Typography

const ROLE_LABEL: Record<string, string> = {
  admin: 'Quản trị viên',
  user: 'Khách hàng',
}

/** Read-only view of the logged-in user's profile — avatar, role, and key
 * fields. Shared by the /account page and AccountInfoModal so the two
 * surfaces can't drift out of sync. */
export function AccountInfo() {
  const user = useAuthStore((state) => state.user)

  if (!user) return null

  return (
    <div>
      <div className="flex items-center gap-[16px] mb-[20px]">
        <Avatar size={64} src={user.avatar || undefined} icon={<UserOutlined />} />
        <div>
          <Title level={4} className="m-0! mb-[4px]! text-(--color-text)">
            {user.fullName}
          </Title>
          <Tag color={user.role === 'admin' ? 'gold' : 'default'}>
            {ROLE_LABEL[user.role] ?? user.role}
          </Tag>
        </div>
      </div>

      <Descriptions bordered column={1}>
        <Descriptions.Item label="Tên đăng nhập">{user.username}</Descriptions.Item>
        <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
        <Descriptions.Item label="Trạng thái">
          <Tag color={user.isActive ? 'green' : 'red'}>
            {user.isActive ? 'Đang hoạt động' : 'Đã bị khóa'}
          </Tag>
        </Descriptions.Item>
      </Descriptions>
    </div>
  )
}
