import {
  Image,
  Input,
  message,
  Popconfirm,
  Select,
  Table,
  Tag,
  Typography,
} from "antd";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { OrderFormModal } from "@/features/orders/components/OrderFormModal";
import { OrderPaymentModal } from "@/features/orders/components/OrderPaymentModal";
import {
  DELIVERY_STATUS_COLORS,
  DELIVERY_STATUS_OPTIONS,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_OPTIONS,
} from "@/features/orders/constants";
import {
  useCreateOrder,
  useDeleteOrder,
  useUpdateDeliveryStatus,
  useUpdateOrder,
  useUpdatePayment,
  useUpdateStatus,
} from "@/features/orders/hooks/useOrderMutations";
import { useOrders } from "@/features/orders/hooks/useOrders";
import type {
  CreateOrderPayload,
  DeliveryStatus,
  Order,
  OrderListParams,
  OrderStatus,
  UpdateOrderPayload,
} from "@/features/orders/types";
import { formatUSD, formatVND } from "@/utils";
import styles from "./Orders.module.css";

const { Text, Title } = Typography;

const DEFAULT_FILTERS: OrderListParams = { page: 1, limit: 10 };

/** Staff order management: tạo/sửa đơn, cập nhật trạng thái giao hàng & thanh toán (xem docApi/order.md). */
export function Orders() {
  const [filters, setFilters] = useState<OrderListParams>(DEFAULT_FILTERS);
  const { data, isLoading, isFetching } = useOrders(filters);

  const createOrder = useCreateOrder();
  const updateOrder = useUpdateOrder();
  const updateStatus = useUpdateStatus();
  const updateDeliveryStatus = useUpdateDeliveryStatus();
  const updatePayment = useUpdatePayment();
  const deleteOrder = useDeleteOrder();

  const [formModal, setFormModal] = useState<{
    open: boolean;
    order: Order | null;
  }>({
    open: false,
    order: null,
  });
  const [paymentModal, setPaymentModal] = useState<{
    open: boolean;
    order: Order | null;
  }>({
    open: false,
    order: null,
  });

  function updateFilters(patch: OrderListParams) {
    setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));
  }

  function openCreateModal() {
    setFormModal({ open: true, order: null });
  }

  function openEditModal(order: Order) {
    setFormModal({ open: true, order });
  }

  function closeFormModal() {
    setFormModal({ open: false, order: null });
  }

  function handleFormSubmit(payload: CreateOrderPayload | UpdateOrderPayload) {
    if (formModal.order) {
      updateOrder.mutate(
        { id: formModal.order.id, payload: payload as UpdateOrderPayload },
        {
          onSuccess: () => {
            message.success("Cập nhật đơn hàng thành công");
            closeFormModal();
          },
          onError: () => message.error("Cập nhật thất bại. Vui lòng thử lại."),
        },
      );
    } else {
      createOrder.mutate(payload as CreateOrderPayload, {
        onSuccess: () => {
          message.success("Tạo đơn hàng thành công");
          closeFormModal();
        },
        onError: () =>
          message.error(
            "Tạo đơn hàng thất bại. Vui lòng kiểm tra lại dữ liệu.",
          ),
      });
    }
  }

  function handleDeliveryStatusChange(
    order: Order,
    deliveryStatus: DeliveryStatus,
  ) {
    updateDeliveryStatus.mutate(
      { id: order.id, deliveryStatus },
      {
        onSuccess: () => message.success("Đã cập nhật trạng thái giao hàng"),
        onError: () => message.error("Cập nhật trạng thái giao hàng thất bại."),
      },
    );
  }

  function handleStatusChange(order: Order, status: OrderStatus) {
    updateStatus.mutate(
      { id: order.id, status },
      {
        onSuccess: () => message.success("Đã cập nhật trạng thái đơn hàng"),
        onError: () => message.error("Cập nhật trạng thái đơn hàng thất bại."),
      },
    );
  }

  function handleDelete(order: Order) {
    deleteOrder.mutate(order.id, {
      onSuccess: () => message.success("Đã xóa đơn hàng"),
      onError: () => message.error("Xóa đơn hàng thất bại. Vui lòng thử lại."),
    });
  }

  function openPaymentModal(order: Order) {
    setPaymentModal({ open: true, order });
  }

  function closePaymentModal() {
    setPaymentModal({ open: false, order: null });
  }

  function handlePaymentSubmit(paidAmount: number) {
    if (!paymentModal.order) return;
    updatePayment.mutate(
      { id: paymentModal.order.id, paidAmount },
      {
        onSuccess: () => {
          message.success("Cập nhật thanh toán thành công");
          closePaymentModal();
        },
        onError: () =>
          message.error("Cập nhật thanh toán thất bại. Vui lòng thử lại."),
      },
    );
  }

  const columns = [
    { title: "Mã đơn", dataIndex: "orderId", key: "orderId" },
    {
      title: "Khách hàng",
      key: "customer",
      render: (_: unknown, order: Order) => (
        <div>
          <div className={styles.customerName}>{order.customer.name}</div>
          {order.customer.phone ? (
            <div className={styles.customerPhone}>{order.customer.phone}</div>
          ) : null}
        </div>
      ),
    },
    {
      title: "Tổng tiền",
      key: "total",
      render: (_: unknown, order: Order) => (
        <div>
          <div>{formatVND(order.summary.totalVND)}</div>
          {order.summary.totalUSD > 0 ? (
            <div className={styles.customerPhone}>
              {formatUSD(order.summary.totalUSD)}
            </div>
          ) : null}
        </div>
      ),
    },
    {
      title: "Công nợ",
      key: "balance",
      render: (_: unknown, order: Order) =>
        order.balance > 0 ? (
          <Text type="danger">{formatVND(order.balance)}</Text>
        ) : (
          <Text type="secondary">Đã thanh toán đủ</Text>
        ),
    },
    {
      title: "Hoa hồng",
      key: "commission",
      render: (_: unknown, order: Order) => (
        <div>
          <div>{formatVND(order.commission)}</div>
          <div className={styles.customerPhone}>{order.commissionPercent}%</div>
        </div>
      ),
    },
    {
      title: "Trạng thái đơn",
      key: "status",
      render: (_: unknown, order: Order) => (
        <Select<OrderStatus>
          size="small"
          value={order.status}
          options={ORDER_STATUS_OPTIONS}
          style={{ width: 140 }}
          onChange={(value) => handleStatusChange(order, value)}
          labelRender={() => (
            <Tag color={ORDER_STATUS_COLORS[order.status]}>
              {
                ORDER_STATUS_OPTIONS.find((o) => o.value === order.status)
                  ?.label
              }
            </Tag>
          )}
        />
      ),
    },
    {
      title: "Giao hàng",
      key: "deliveryStatus",
      render: (_: unknown, order: Order) => (
        <Select<DeliveryStatus>
          size="small"
          value={order.deliveryStatus}
          options={DELIVERY_STATUS_OPTIONS}
          style={{ width: 140 }}
          onChange={(value) => handleDeliveryStatusChange(order, value)}
          labelRender={() => (
            <Tag color={DELIVERY_STATUS_COLORS[order.deliveryStatus]}>
              {
                DELIVERY_STATUS_OPTIONS.find(
                  (o) => o.value === order.deliveryStatus,
                )?.label
              }
            </Tag>
          )}
        />
      ),
    },
    {
      title: "Ảnh",
      key: "images",
      render: (_: unknown, order: Order) =>
        order.images.length > 0 ? (
          <Image.PreviewGroup items={order.images}>
            <div className={styles.imageCell}>
              <Image
                src={order.images[0]}
                width={40}
                height={40}
                className={styles.imageThumb}
              />
              {order.images.length > 1 ? (
                <Text type="secondary" className={styles.imageCount}>
                  +{order.images.length - 1}
                </Text>
              ) : null}
            </div>
          </Image.PreviewGroup>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (value: string) => new Date(value).toLocaleDateString("vi-VN"),
    },
    {
      title: "Hành động",
      key: "actions",
      render: (_: unknown, order: Order) => (
        <div className={styles.actions}>
          <Button size="small" onClick={() => openPaymentModal(order)}>
            Thanh toán
          </Button>
          <Button size="small" onClick={() => openEditModal(order)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xóa đơn hàng này?"
            description="Hành động này không thể hoàn tác."
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(order)}
          >
            <Button size="small" danger>
              Xóa
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div>
      <Title level={3} className={styles.pageTitle}>
        Đơn hàng
      </Title>

      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <Input.Search
            allowClear
            placeholder="Tìm theo mã đơn, tên/SĐT khách hàng"
            className={styles.searchInput}
            onSearch={(value) => updateFilters({ search: value || undefined })}
          />
          <Select
            allowClear
            placeholder="Trạng thái đơn"
            className={styles.filterSelect}
            options={ORDER_STATUS_OPTIONS}
            onChange={(value) => updateFilters({ status: value })}
          />
          <Select
            allowClear
            placeholder="Trạng thái giao hàng"
            className={styles.filterSelect}
            options={DELIVERY_STATUS_OPTIONS}
            onChange={(value) => updateFilters({ deliveryStatus: value })}
          />
        </div>
        <Button type="primary" onClick={openCreateModal}>
          Tạo đơn hàng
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
          onChange: (page, pageSize) =>
            updateFilters({ page, limit: pageSize }),
        }}
      />

      <OrderFormModal
        key={formModal.order?.id ?? "create"}
        open={formModal.open}
        mode={formModal.order ? "edit" : "create"}
        initialOrder={formModal.order}
        loading={createOrder.isPending || updateOrder.isPending}
        onCancel={closeFormModal}
        onSubmit={handleFormSubmit}
      />

      <OrderPaymentModal
        open={paymentModal.open}
        order={paymentModal.order}
        loading={updatePayment.isPending}
        onCancel={closePaymentModal}
        onSubmit={handlePaymentSubmit}
      />
    </div>
  );
}
