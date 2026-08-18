import { Input, message, Popconfirm, Select, Table, Tag } from 'antd'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useUsers } from '@/features/users/hooks/useUsers'
import { useCreateUser, useDeleteUser, useUpdateUser } from '@/features/users/hooks/useUserMutations'
import type { User, UserListParams } from '@/features/users/types'
import { UserFormModal, type UserFormValues } from '@/features/users/components/UserFormModal'
import { useAuthStore } from '@/store/useAuthStore'
import styles from './AdminUsers.module.css'

const DEFAULT_FILTERS: UserListParams = { page: 1, limit: 10 }

export function AdminUsers() {
  const currentUser = useAuthStore((state) => state.user)
  const [filters, setFilters] = useState<UserListParams>(DEFAULT_FILTERS)
  const { data, isLoading, isFetching } = useUsers(filters)
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const deleteUser = useDeleteUser()

  const [modalState, setModalState] = useState<{ open: boolean; user: User | null }>({
    open: false,
    user: null,
  })

  function updateFilters(patch: UserListParams) {
    setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }))
  }

  function openCreateModal() {
    setModalState({ open: true, user: null })
  }

  function openEditModal(user: User) {
    setModalState({ open: true, user })
  }

  function closeModal() {
    setModalState({ open: false, user: null })
  }

  function handleSubmit(values: UserFormValues) {
    if (modalState.user) {
      const { password, ...rest } = values
      updateUser.mutate(
        { id: modalState.user.id, payload: password ? { ...rest, password } : rest },
        {
          onSuccess: () => {
            message.success('Cập nhật người dùng thành công')
            closeModal()
          },
          onError: () => message.error('Cập nhật thất bại. Vui lòng thử lại.'),
        },
      )
    } else {
      createUser.mutate(
        { ...values, password: values.password ?? '' },
        {
          onSuccess: () => {
            message.success('Tạo người dùng thành công')
            closeModal()
          },
          onError: () => message.error('Tạo người dùng thất bại. Username/email có thể đã tồn tại.'),
        },
      )
    }
  }

  function handleDelete(user: User) {
    deleteUser.mutate(user.id, {
      onSuccess: () => message.success('Đã xóa người dùng'),
      onError: () => message.error('Xóa thất bại. Vui lòng thử lại.'),
    })
  }

  const columns = [
    { title: 'Tên đăng nhập', dataIndex: 'username', key: 'username' },
    { title: 'Họ và tên', dataIndex: 'fullName', key: 'fullName' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    {
      title: 'Vai trò',
      dataIndex: 'role',
      key: 'role',
      render: (role: User['role']) => (
        <Tag color={role === 'admin' ? 'gold' : 'default'}>
          {role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
        </Tag>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>{isActive ? 'Hoạt động' : 'Đã khóa'}</Tag>
      ),
    },
    {
      title: 'Lương cơ bản',
      dataIndex: 'baseSalary',
      key: 'baseSalary',
      render: (baseSalary: number) => `${(baseSalary ?? 0).toLocaleString('vi-VN')} đ`,
    },
    {
      title: 'Hành động',
      key: 'actions',
      render: (_: unknown, user: User) => (
        <div className={styles.actions}>
          <Button size="small" onClick={() => openEditModal(user)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xóa người dùng này?"
            description="Hành động này không thể hoàn tác."
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            disabled={user.id === currentUser?.id}
            onConfirm={() => handleDelete(user)}
          >
            <Button size="small" danger disabled={user.id === currentUser?.id}>
              Xóa
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <Input.Search
            allowClear
            placeholder="Tìm theo username, họ tên, email"
            className={styles.searchInput}
            onSearch={(value) => updateFilters({ search: value || undefined })}
          />
          <Select
            allowClear
            placeholder="Vai trò"
            className={styles.filterSelect}
            options={
              [
                { label: 'Quản trị viên', value: 'admin' },
                { label: 'Khách hàng', value: 'user' },
              ] as const
            }
            onChange={(value) => updateFilters({ role: value })}
          />
          <Select
            allowClear
            placeholder="Trạng thái"
            className={styles.filterSelect}
            options={
              [
                { label: 'Đang hoạt động', value: 'true' },
                { label: 'Đã khóa', value: 'false' },
              ] as const
            }
            onChange={(value) => updateFilters({ isActive: value === undefined ? undefined : value === 'true' })}
          />
        </div>
        <Button type="primary" onClick={openCreateModal}>
          Thêm người dùng
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={data?.items}
        loading={isLoading || isFetching}
        pagination={{
          current: data?.pagination.page ?? filters.page,
          pageSize: data?.pagination.limit ?? filters.limit,
          total: data?.pagination.total,
          showSizeChanger: true,
          onChange: (page, pageSize) => updateFilters({ page, limit: pageSize }),
        }}
      />

      <UserFormModal
        open={modalState.open}
        mode={modalState.user ? 'edit' : 'create'}
        initialUser={modalState.user}
        loading={createUser.isPending || updateUser.isPending}
        onCancel={closeModal}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
