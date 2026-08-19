import { ShoppingOutlined } from '@ant-design/icons'
import { Input, message, Table, Typography } from 'antd'
import { useState } from 'react'
import { DeleteButton } from '@/components/common/DeleteButton'
import { EditButton } from '@/components/common/EditButton'
import { Button } from '@/components/ui/Button'
import { CustomerFormModal, type CustomerFormValues } from '@/features/customers/components/CustomerFormModal'
import { CustomerOrdersModal } from '@/features/customers/components/CustomerOrdersModal'
import {
  useCreateCustomer,
  useDeleteCustomer,
  useUpdateCustomer,
} from '@/features/customers/hooks/useCustomerMutations'
import { useCustomers } from '@/features/customers/hooks/useCustomers'
import type { Customer, CustomerListParams } from '@/features/customers/types'
import { extractErrorMessage } from '@/utils'
import styles from './Customers.module.css'

const { Title } = Typography

const DEFAULT_FILTERS: CustomerListParams = { page: 1, limit: 10 }

const COLUMNS = (
  openEditModal: (c: Customer) => void,
  openOrdersModal: (c: Customer) => void,
  handleDelete: (c: Customer) => void,
) => [
  { title: 'Tên khách hàng', dataIndex: 'name', key: 'name' },
  {
    title: 'Số điện thoại',
    dataIndex: 'phone',
    key: 'phone',
    render: (phone?: string) => phone || '—',
  },
  {
    title: 'Nguồn khách',
    dataIndex: 'source',
    key: 'source',
    render: (source?: string) => source || '—',
  },
  {
    title: 'Điểm tích lũy',
    dataIndex: 'points',
    key: 'points',
    render: (points: number) => (points ?? 0).toLocaleString('vi-VN'),
  },
  {
    title: 'Tổng đơn hàng',
    dataIndex: 'totalOrders',
    key: 'totalOrders',
    render: (totalOrders?: number) => (totalOrders ?? 0).toLocaleString('vi-VN'),
  },
  {
    title: 'Lần mua gần nhất',
    dataIndex: 'lastPurchaseAt',
    key: 'lastPurchaseAt',
    render: (lastPurchaseAt?: string | null) =>
      lastPurchaseAt ? new Date(lastPurchaseAt).toLocaleDateString('vi-VN') : '—',
  },
  {
    title: 'Ngày tạo',
    dataIndex: 'createdAt',
    key: 'createdAt',
    render: (value: string) => new Date(value).toLocaleDateString('vi-VN'),
  },
  {
    title: 'Hành động',
    key: 'actions',
    render: (_: unknown, customer: Customer) => (
      <div className={styles.actions}>
        <EditButton onClick={() => openEditModal(customer)} />
        <Button
          size="small"
          color="primary"
          variant="outlined"
          icon={<ShoppingOutlined />}
          onClick={() => openOrdersModal(customer)}
        >
          Xem đơn hàng
        </Button>
        <DeleteButton
          title="Xóa khách hàng này?"
          description="Không thể xóa nếu khách đã có đơn hàng hoàn thành."
          onConfirm={() => handleDelete(customer)}
        />
      </div>
    ),
  },
]

/** Khách hàng mua đơn (khác với AdminUsers — quản lý tài khoản đăng nhập admin/nhân viên). */
export function Customers() {
  const [filters, setFilters] = useState<CustomerListParams>(DEFAULT_FILTERS)
  const { data, isLoading, isFetching } = useCustomers(filters)
  const createCustomer = useCreateCustomer()
  const updateCustomer = useUpdateCustomer()
  const deleteCustomer = useDeleteCustomer()

  const [modalState, setModalState] = useState<{ open: boolean; customer: Customer | null }>({
    open: false,
    customer: null,
  })
  const [ordersModal, setOrdersModal] = useState<{ open: boolean; customer: Customer | null }>({
    open: false,
    customer: null,
  })

  function updateFilters(patch: CustomerListParams) {
    setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }))
  }

  function openCreateModal() {
    setModalState({ open: true, customer: null })
  }

  function openEditModal(customer: Customer) {
    setModalState({ open: true, customer })
  }

  function closeModal() {
    setModalState({ open: false, customer: null })
  }

  function openOrdersModal(customer: Customer) {
    setOrdersModal({ open: true, customer })
  }

  function closeOrdersModal() {
    setOrdersModal({ open: false, customer: null })
  }

  function handleSubmit(values: CustomerFormValues) {
    if (modalState.customer) {
      updateCustomer.mutate(
        { id: modalState.customer.id, payload: values },
        {
          onSuccess: () => {
            message.success('Cập nhật khách hàng thành công')
            closeModal()
          },
          onError: (err) => message.error(extractErrorMessage(err, 'Cập nhật thất bại. Vui lòng thử lại.')),
        },
      )
    } else {
      createCustomer.mutate(values, {
        onSuccess: () => {
          message.success('Tạo khách hàng thành công')
          closeModal()
        },
        onError: (err) => message.error(extractErrorMessage(err, 'Tạo khách hàng thất bại. Vui lòng thử lại.')),
      })
    }
  }

  function handleDelete(customer: Customer) {
    deleteCustomer.mutate(customer.id, {
      onSuccess: () => message.success('Đã xóa khách hàng'),
      onError: (err) => message.error(extractErrorMessage(err, 'Xóa khách hàng thất bại. Vui lòng thử lại.')),
    })
  }

  return (
    <div>
      <Title level={3} className={styles.pageTitle}>
        Khách hàng
      </Title>

      <div className={styles.toolbar}>
        <Input.Search
          allowClear
          placeholder="Tìm theo tên, số điện thoại"
          className={styles.searchInput}
          onSearch={(value) => updateFilters({ search: value || undefined })}
        />
        <Button type="primary" onClick={openCreateModal}>
          Thêm khách hàng
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={COLUMNS(openEditModal, openOrdersModal, handleDelete)}
        dataSource={data?.items}
        loading={isLoading || isFetching}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: data?.pagination.page ?? filters.page,
          pageSize: data?.pagination.limit ?? filters.limit,
          total: data?.pagination.total,
          onChange: (page, pageSize) => updateFilters({ page, limit: pageSize }),
        }}
      />

      <CustomerFormModal
        open={modalState.open}
        mode={modalState.customer ? 'edit' : 'create'}
        initialCustomer={modalState.customer}
        loading={createCustomer.isPending || updateCustomer.isPending}
        onCancel={closeModal}
        onSubmit={handleSubmit}
      />

      <CustomerOrdersModal
        open={ordersModal.open}
        customer={ordersModal.customer}
        onCancel={closeOrdersModal}
      />
    </div>
  )
}
