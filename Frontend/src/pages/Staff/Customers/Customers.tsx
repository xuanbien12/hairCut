import { Input, Table, Tag, Typography } from 'antd'
import { useState } from 'react'
import { useUsers } from '@/features/users/hooks/useUsers'
import type { UserListParams } from '@/features/users/types'
import styles from './Customers.module.css'

const { Title } = Typography

const COLUMNS = [
  { title: 'Tên đăng nhập', dataIndex: 'username', key: 'username' },
  { title: 'Họ và tên', dataIndex: 'fullName', key: 'fullName' },
  { title: 'Email', dataIndex: 'email', key: 'email' },
  {
    title: 'Trạng thái',
    dataIndex: 'isActive',
    key: 'isActive',
    render: (isActive: boolean) => (
      <Tag color={isActive ? 'green' : 'red'}>{isActive ? 'Hoạt động' : 'Đã khóa'}</Tag>
    ),
  },
  {
    title: 'Ngày tạo',
    dataIndex: 'createdAt',
    key: 'createdAt',
    render: (value: string) => new Date(value).toLocaleDateString('vi-VN'),
  },
]

/** Read-only view of accounts with role "user" — reuses the same /users API, filtered server-side. */
export function Customers() {
  const [filters, setFilters] = useState<UserListParams>({ role: 'user', page: 1, limit: 10 })
  const { data, isLoading, isFetching } = useUsers(filters)

  return (
    <div>
      <Title level={3}>Khách hàng</Title>

      <Input.Search
        allowClear
        placeholder="Tìm theo username, họ tên, email"
        className={styles.searchInput}
        onSearch={(value) => setFilters((prev) => ({ ...prev, search: value || undefined, page: 1 }))}
      />

      <Table
        rowKey="id"
        columns={COLUMNS}
        dataSource={data?.items}
        loading={isLoading || isFetching}
        pagination={{
          current: data?.pagination.page ?? filters.page,
          pageSize: data?.pagination.limit ?? filters.limit,
          total: data?.pagination.total,
          onChange: (page, pageSize) => setFilters((prev) => ({ ...prev, page, limit: pageSize })),
        }}
      />
    </div>
  )
}
