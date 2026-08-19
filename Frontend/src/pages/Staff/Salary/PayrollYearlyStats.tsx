import {
  BankOutlined,
  DollarCircleOutlined,
  FallOutlined,
  PercentageOutlined,
  RiseOutlined,
  ShoppingOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { StatCard } from "@/components/common/StatCard";
import type { PayrollYearlyOverview } from "@/features/payroll/types";
import { formatUSD, formatVND } from "@/utils";
import styles from "./PayrollYearlyStats.module.css";

type PayrollYearlyStatsProps = {
  data?: PayrollYearlyOverview;
};

/** Khối thống kê tổng năm + 2 thẻ nổi bật tháng lương cao/thấp nhất — dùng
 * ngay trên trang Tiền lương (không phải modal), dựa trên
 * GET /payrolls/me/yearly-overview (xem docApi/salary.md §3). */
export function PayrollYearlyStats({ data }: PayrollYearlyStatsProps) {
  const summary = data?.summary;

  return (
    <>
      <div className={styles.grid}>
        <StatCard
          icon={<BankOutlined />}
          label="Lương cơ bản"
          value={formatVND(summary?.totalBaseSalary ?? 0)}
          tone="blue"
          highlight
        />
        <StatCard
          icon={<WalletOutlined />}
          label="Lương thực nhận"
          value={formatVND(summary?.totalNetSalary ?? 0)}
          tone="green"
          highlight
        />
        <StatCard
          icon={<PercentageOutlined />}
          label="Tiền hoa hồng"
          value={formatVND(summary?.totalCommission ?? 0)}
        />
        <StatCard
          icon={<ShoppingOutlined />}
          label="Tổng đơn bán được"
          value={(summary?.totalOrders ?? 0).toLocaleString("vi-VN")}
        />
        <StatCard
          icon={<DollarCircleOutlined />}
          label="Tổng tiền hàng bán được"
          value={formatUSD(summary?.totalOrderValueUSD ?? 0)}
          hint={formatVND(summary?.totalOrderValueVND ?? 0)}
        />
      </div>

      <div className={styles.highlightGrid}>
        <div className={`${styles.highlightCard} ${styles.highlightGood}`}>
          <RiseOutlined className={styles.highlightIcon} />
          <div>
            <div className={styles.highlightLabel}>Tháng lương cao nhất</div>
            <div className={styles.highlightValue}>
              {summary?.highestMonth
                ? `Tháng ${summary.highestMonth.month} — ${formatVND(summary.highestMonth.netSalary)}`
                : "Chưa có dữ liệu"}
            </div>
          </div>
        </div>
        <div className={`${styles.highlightCard} ${styles.highlightBad}`}>
          <FallOutlined className={styles.highlightIcon} />
          <div>
            <div className={styles.highlightLabel}>Tháng lương thấp nhất</div>
            <div className={styles.highlightValue}>
              {summary?.lowestMonth
                ? `Tháng ${summary.lowestMonth.month} — ${formatVND(summary.lowestMonth.netSalary)}`
                : "Chưa có dữ liệu"}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
