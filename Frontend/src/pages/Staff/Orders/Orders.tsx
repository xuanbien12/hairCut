import { DeleteButton } from "@/components/common/DeleteButton";
import { EditButton } from "@/components/common/EditButton";
import { Button } from "@/components/ui/Button";
import { OrderFormModal } from "@/features/orders/components/OrderFormModal";
import { OrderPaymentModal } from "@/features/orders/components/OrderPaymentModal";
import { StatusPillSelect } from "@/features/orders/components/StatusPillSelect";
import {
  DELIVERY_STATUS_COLORS,
  DELIVERY_STATUS_OPTIONS,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_FILTER_OPTIONS,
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
import { useCustomers } from "@/features/customers/hooks/useCustomers";
import { useDebouncedValue } from "@/hooks";
import type {
  CreateOrderPayload,
  DeliveryStatus,
  Order,
  OrderListParams,
  OrderStatus,
  UpdateOrderPayload,
} from "@/features/orders/types";
import { extractErrorMessage, formatUSD, formatVND } from "@/utils";
import { WalletOutlined } from "@ant-design/icons";
import {
  DatePicker,
  Image,
  Input,
  message,
  Select,
  Table,
  type TimeRangePickerProps,
  Typography,
} from "antd";
import dayjs from "dayjs";
import { useState } from "react";
import styles from "./Orders.module.css";

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

const DEFAULT_FILTERS: OrderListParams = { page: 1, limit: 10 };

function startOfWeek(date: dayjs.Dayjs) {
  const day = date.day();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  return date.add(diffToMonday, "day").startOf("day");
}

function endOfWeek(date: dayjs.Dayjs) {
  return startOfWeek(date).add(6, "day").endOf("day");
}

const DATE_RANGE_PRESETS: TimeRangePickerProps["presets"] = [
  { label: "Hôm nay", value: [dayjs().startOf("day"), dayjs().endOf("day")] },
  {
    label: "Hôm qua",
    value: [
      dayjs().subtract(1, "day").startOf("day"),
      dayjs().subtract(1, "day").endOf("day"),
    ],
  },
  {
    label: "7 ngày qua",
    value: [dayjs().subtract(6, "day").startOf("day"), dayjs().endOf("day")],
  },
  { label: "Tuần này", value: [startOfWeek(dayjs()), endOfWeek(dayjs())] },
  {
    label: "Tuần trước",
    value: [
      startOfWeek(dayjs().subtract(7, "day")),
      endOfWeek(dayjs().subtract(7, "day")),
    ],
  },
  {
    label: "30 ngày qua",
    value: [dayjs().subtract(29, "day").startOf("day"), dayjs().endOf("day")],
  },
  {
    label: "Tháng này",
    value: [dayjs().startOf("month"), dayjs().endOf("month")],
  },
  {
    label: "Tháng trước",
    value: [
      dayjs().subtract(1, "month").startOf("month"),
      dayjs().subtract(1, "month").endOf("month"),
    ],
  },
  { label: "Năm nay", value: [dayjs().startOf("year"), dayjs().endOf("year")] },
];

/** Staff order management: tạo/sửa đơn, cập nhật trạng thái giao hàng & thanh toán (xem docApi/order.md). */
export function Orders() {
  const [filters, setFilters] = useState<OrderListParams>(DEFAULT_FILTERS);
  const { data, isLoading, isFetching } = useOrders(filters);

  const [customerSearch, setCustomerSearch] = useState("");
  const debouncedCustomerSearch = useDebouncedValue(customerSearch, 300);
  const { data: customerResult, isFetching: isSearchingCustomers } = useCustomers({
    search: debouncedCustomerSearch || undefined,
    limit: 10,
  });
  const customerFilterOptions = (customerResult?.items ?? []).map((c) => ({
    label: c.phone ? `${c.name} · ${c.phone}` : c.name,
    value: c.id,
  }));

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

  function handleDateRangeChange(
    value: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
  ) {
    const [from, to] = value ?? [null, null];
    updateFilters({
      fromDate: from ? from.startOf("day").toISOString() : undefined,
      toDate: to ? to.endOf("day").toISOString() : undefined,
    });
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
          onError: (err) =>
            message.error(
              extractErrorMessage(err, "Cập nhật thất bại. Vui lòng thử lại."),
            ),
        },
      );
    } else {
      createOrder.mutate(payload as CreateOrderPayload, {
        onSuccess: () => {
          message.success("Tạo đơn hàng thành công");
          closeFormModal();
        },
        onError: (err) =>
          message.error(
            extractErrorMessage(
              err,
              "Tạo đơn hàng thất bại. Vui lòng kiểm tra lại dữ liệu.",
            ),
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
        onError: (err) =>
          message.error(
            extractErrorMessage(err, "Cập nhật trạng thái giao hàng thất bại."),
          ),
      },
    );
  }

  function handleStatusChange(order: Order, status: OrderStatus) {
    updateStatus.mutate(
      { id: order.id, status },
      {
        onSuccess: () => message.success("Đã cập nhật trạng thái đơn hàng"),
        onError: (err) =>
          message.error(
            extractErrorMessage(err, "Cập nhật trạng thái đơn hàng thất bại."),
          ),
      },
    );
  }

  function handleDelete(order: Order) {
    deleteOrder.mutate(order.id, {
      onSuccess: () => message.success("Đã xóa đơn hàng"),
      onError: (err) =>
        message.error(
          extractErrorMessage(err, "Xóa đơn hàng thất bại. Vui lòng thử lại."),
        ),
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
        onError: (err) =>
          message.error(
            extractErrorMessage(
              err,
              "Cập nhật thanh toán thất bại. Vui lòng thử lại.",
            ),
          ),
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
          <div>{formatUSD(order.summary.totalUSD)}</div>
        </div>
      ),
    },
    {
      title: "Đã thanh toán",
      key: "paidAmount",
      render: (_: unknown, order: Order) => formatUSD(order.paidAmount),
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
        <StatusPillSelect<OrderStatus>
          value={order.status}
          options={ORDER_STATUS_OPTIONS}
          colorMap={ORDER_STATUS_COLORS}
          onChange={(value) => handleStatusChange(order, value)}
        />
      ),
    },
    {
      title: "Giao hàng",
      key: "deliveryStatus",
      render: (_: unknown, order: Order) => (
        <StatusPillSelect<DeliveryStatus>
          value={order.deliveryStatus}
          options={DELIVERY_STATUS_OPTIONS}
          colorMap={DELIVERY_STATUS_COLORS}
          onChange={(value) => handleDeliveryStatusChange(order, value)}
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
          <Button
            size="small"
            color="primary"
            variant="outlined"
            icon={<WalletOutlined />}
            onClick={() => openPaymentModal(order)}
          >
            Thanh toán
          </Button>
          <EditButton onClick={() => openEditModal(order)} />
          <DeleteButton
            title="Xóa đơn hàng này?"
            onConfirm={() => handleDelete(order)}
          />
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
            allowClear={true}
            placeholder="Tìm theo mã đơn, tên/SĐT khách hàng"
            className={styles.searchInput}
            onSearch={(value) => updateFilters({ search: value || undefined })}
          />

          <RangePicker
            allowClear
            format="DD/MM/YYYY"
            placeholder={["Từ ngày", "Đến ngày"]}
            className={styles.dateRangePicker}
            presets={DATE_RANGE_PRESETS}
            onChange={(value) =>
              handleDateRangeChange(
                value as [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
              )
            }
          />

          <Select
            showSearch
            allowClear
            placeholder="Khách hàng"
            className={styles.filterSelect}
            filterOption={false}
            loading={isSearchingCustomers}
            options={customerFilterOptions}
            onSearch={setCustomerSearch}
            onChange={(value) => updateFilters({ customerId: value })}
            notFoundContent={
              isSearchingCustomers ? "Đang tìm..." : "Không tìm thấy khách hàng"
            }
          />
          <Select
            allowClear
            placeholder="Trạng thái đơn"
            className={styles.filterSelect}
            options={ORDER_STATUS_FILTER_OPTIONS}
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
        scroll={{ x: "max-content" }}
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
