import { useState } from "react";
import { StatCard } from "@/components/common/StatCard";
import type { PayrollMonthOverview } from "@/features/payroll/types";
import { formatUSD, formatVND } from "@/utils";
import {
  BankOutlined,
  DollarCircleOutlined,
  PercentageOutlined,
  ShoppingOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { PayrollOrdersModal } from "./PayrollOrdersModal";
import styles from "./PayrollYearlyStats.module.css";

type PayrollMonthlyStatsProps = {
  data?: PayrollMonthOverview;
  year: number;
  month: number;
};

/** Khối thống kê cho 1 THÁNG cụ thể — dùng khi trang Tiền lương đang lọc
 * theo tháng, thay cho PayrollYearlyStats (tổng cả năm). Không có 2 thẻ
 * "tháng cao/thấp nhất" vì đang xem đúng 1 tháng, không có gì để so sánh.
 * 3 thẻ "Tiền hoa hồng"/"Tổng đơn bán được"/"Tổng tiền hàng bán được" đều
 * tổng hợp từ cùng 1 danh sách đơn (`data.orders`) — bấm vào thẻ nào cũng mở
 * chung 1 modal liệt kê đúng danh sách đó, không cần gọi thêm API. */
export function PayrollMonthlyStats({ data, year, month }: PayrollMonthlyStatsProps) {
  const overview = data?.overview;
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);

  return (
    <div className={styles.grid}>
      <StatCard
        icon={<BankOutlined />}
        label="Lương cơ bản"
        value={formatVND(overview?.baseSalary ?? 0)}
        tone="blue"
        highlight
      />
      <StatCard
        icon={<WalletOutlined />}
        label="Lương thực nhận(LCB + HH)"
        value={formatVND(overview?.netSalary ?? 0)}
        tone="green"
        highlight
      />
      <StatCard
        icon={<PercentageOutlined />}
        label="Tiền hoa hồng"
        value={formatVND(overview?.totalCommission ?? 0)}
        onClick={() => setOrdersModalOpen(true)}
      />
      <StatCard
        icon={<ShoppingOutlined />}
        label="Tổng đơn bán được"
        value={(overview?.totalOrders ?? 0).toLocaleString("vi-VN")}
        onClick={() => setOrdersModalOpen(true)}
      />
      <StatCard
        icon={<DollarCircleOutlined />}
        label="Tổng tiền hàng bán được"
        value={formatUSD(overview?.totalOrderValueUSD ?? 0)}
        hint={formatVND(overview?.totalOrderValue ?? 0)}
        onClick={() => setOrdersModalOpen(true)}
      />

      <PayrollOrdersModal
        open={ordersModalOpen}
        orders={data?.orders ?? []}
        periodLabel={`Tháng ${month}/${year}`}
        onCancel={() => setOrdersModalOpen(false)}
      />
    </div>
  );
}
