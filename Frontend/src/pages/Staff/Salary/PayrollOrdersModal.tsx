import { Modal, Table } from "antd";
import type { PayrollOrderSummary } from "@/features/payroll/types";
import { formatUSD, formatVND } from "@/utils";
import styles from "./PayrollOrdersModal.module.css";

const COLUMNS = [
  { title: "Mã đơn", dataIndex: "orderId", key: "orderId" },
  {
    title: "Khách hàng",
    key: "customer",
    render: (_: unknown, order: PayrollOrderSummary) => (
      <div>
        <div>{order.customer.name}</div>
        {order.customer.phone ? (
          <div className={styles.secondary}>{order.customer.phone}</div>
        ) : null}
      </div>
    ),
  },
  {
    title: "Tổng tiền",
    key: "total",
    render: (_: unknown, order: PayrollOrderSummary) => (
      <div>
        <div>{formatUSD(order.summary.totalUSD)}</div>
        <div className={styles.secondary}>{formatVND(order.summary.totalVND)}</div>
      </div>
    ),
  },
  {
    title: "Hoa hồng",
    dataIndex: "commission",
    key: "commission",
    render: (value: number) => formatVND(value),
  },
  {
    title: "Ngày tạo",
    dataIndex: "createdAt",
    key: "createdAt",
    render: (value: string) => new Date(value).toLocaleDateString("vi-VN"),
  },
];

type PayrollOrdersModalProps = {
  open: boolean;
  orders: PayrollOrderSummary[];
  /** VD "Tháng 8/2026" — ghép vào tiêu đề modal. */
  periodLabel: string;
  onCancel: () => void;
};

/** Danh sách đơn hàng (completed) đứng sau 3 số liệu "Tiền hoa hồng"/"Tổng
 * đơn bán được"/"Tổng tiền hàng bán được" ở PayrollMonthlyStats — click vào
 * số liệu nào cũng mở đúng modal này vì cả 3 đều tổng hợp từ cùng 1 danh
 * sách đơn. Dữ liệu lấy thẳng từ `orders` đã có sẵn trong GET
 * /payrolls/me/overview (xem PayrollMonthlyCharts — cùng cách dùng lại dữ
 * liệu này, không cần gọi thêm API). */
export function PayrollOrdersModal({
  open,
  orders,
  periodLabel,
  onCancel,
}: PayrollOrdersModalProps) {
  return (
    <Modal
      open={open}
      title={`Danh sách đơn hàng — ${periodLabel}`}
      onCancel={onCancel}
      footer={null}
      width={900}
    >
      <Table<PayrollOrderSummary>
        rowKey="id"
        columns={COLUMNS}
        dataSource={orders}
        scroll={{ x: "max-content" }}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
      />
    </Modal>
  );
}
