import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarCircleOutlined,
  GiftOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";
import { Descriptions, Input, Modal, Select, Table, Tag } from "antd";
import { useState } from "react";
import { StatCard } from "@/components/common/StatCard";
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_OPTIONS,
} from "@/features/orders/constants";
import type { Order } from "@/features/orders/types";
import { formatUSD, formatVND } from "@/utils";
import { useCustomerOrderSummary } from "../hooks/useCustomerOrderSummary";
import type { Customer, CustomerOrderSummaryParams } from "../types";
import styles from "./CustomerOrdersModal.module.css";

type CustomerOrdersModalProps = {
  open: boolean;
  /** Chỉ dùng id + name (tiêu đề modal) — nhận Pick thay vì Customer đầy đủ
   * để nơi gọi (VD Dashboard) không cần fetch/khớp toàn bộ shape Customer. */
  customer: Pick<Customer, "id" | "name"> | null;
  onCancel: () => void;
};

const DEFAULT_PARAMS: CustomerOrderSummaryParams = { page: 1, limit: 10 };

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const year = CURRENT_YEAR - i;
  return { value: year, label: `Năm ${year}` };
});

const SORT_OPTIONS = [
  { value: "total_desc", label: "Đơn lớn nhất" },
  { value: "total_asc", label: "Đơn nhỏ nhất" },
];

const COLUMNS = [
  { title: "Mã đơn", dataIndex: "orderId", key: "orderId" },
  {
    title: "Tổng tiền",
    key: "total",
    render: (_: unknown, order: Order) => (
      <div>
        <div>{formatUSD(order.summary.totalUSD)}</div>
        <div className={styles.totalSecondary}>
          {formatVND(order.summary.totalVND)}
        </div>
      </div>
    ),
  },
  {
    title: "Trạng thái",
    key: "status",
    render: (_: unknown, order: Order) => (
      <Tag color={ORDER_STATUS_COLORS[order.status]}>
        {ORDER_STATUS_OPTIONS.find((o) => o.value === order.status)?.label}
      </Tag>
    ),
  },
  {
    title: "Ngày tạo",
    dataIndex: "createdAt",
    key: "createdAt",
    render: (value: string) => new Date(value).toLocaleDateString("vi-VN"),
  },
];

/** Modal xem lịch sử mua hàng của 1 khách — thống kê tổng quan + danh sách đơn (lọc năm/tìm kiếm/sắp xếp). */
export function CustomerOrdersModal({
  open,
  customer,
  onCancel,
}: CustomerOrdersModalProps) {
  const [params, setParams] =
    useState<CustomerOrderSummaryParams>(DEFAULT_PARAMS);
  const { data, isLoading, isFetching } = useCustomerOrderSummary(
    open ? customer?.id : undefined,
    params,
  );

  function updateParams(patch: CustomerOrderSummaryParams) {
    setParams((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));
  }

  return (
    <Modal
      open={open}
      title={
        customer ? `Lịch sử mua hàng: ${customer.name}` : "Lịch sử mua hàng"
      }
      onCancel={onCancel}
      footer={null}
      width={1400}
      afterOpenChange={(isOpen) => {
        if (isOpen) setParams(DEFAULT_PARAMS);
      }}
    >
      {data?.customer ? (
        <Descriptions
          bordered
          size="small"
          column={3}
          className={styles.customerInfo}
        >
          <Descriptions.Item label="Số điện thoại">
            {data.customer.phone || "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Nguồn khách">
            {data.customer.source || "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Ngày trở thành khách hàng">
            {new Date(data.customer.createdAt).toLocaleDateString("vi-VN")}
          </Descriptions.Item>
        </Descriptions>
      ) : null}

      <div className={styles.stats}>
        <StatCard
          icon={<ShoppingOutlined />}
          label="Tổng số đơn"
          value={data?.stats.totalOrders ?? 0}
        />
        <StatCard
          icon={<CheckCircleOutlined />}
          label="Số lần mua (đã hoàn thành)"
          value={data?.stats.completedOrders ?? 0}
        />
        <StatCard
          icon={<DollarCircleOutlined />}
          label="Tổng tiền đã mua"
          value={formatVND(data?.stats.totalRevenue ?? 0)}
        />
        <StatCard
          icon={<GiftOutlined />}
          label="Điểm tích lũy"
          value={`${data?.stats.totalPoints ?? 0} điểm`}
        />
        <StatCard
          icon={<ClockCircleOutlined />}
          label="Lần mua gần nhất"
          value={
            data?.stats.lastPurchaseAt
              ? new Date(data.stats.lastPurchaseAt).toLocaleDateString(
                  "vi-VN",
                )
              : "Chưa có"
          }
        />
      </div>

      <div className={styles.filters}>
        <Input.Search
          allowClear
          placeholder="Tìm theo mã đơn"
          className={styles.searchInput}
          onSearch={(value) => updateParams({ search: value || undefined })}
        />
        <Select
          allowClear
          placeholder="Lọc theo năm"
          className={styles.filterSelect}
          options={YEAR_OPTIONS}
          onChange={(value) => updateParams({ year: value })}
        />
        <Select
          allowClear
          placeholder="Sắp xếp theo tổng tiền"
          className={styles.filterSelect}
          options={SORT_OPTIONS}
          onChange={(value) => updateParams({ sort: value })}
        />
      </div>

      <Table<Order>
        rowKey="id"
        columns={COLUMNS}
        dataSource={data?.orders.items}
        loading={isLoading || isFetching}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: data?.orders.pagination.page ?? params.page,
          pageSize: data?.orders.pagination.limit ?? params.limit,
          total: data?.orders.pagination.total,
          onChange: (page, pageSize) => updateParams({ page, limit: pageSize }),
        }}
      />
    </Modal>
  );
}
