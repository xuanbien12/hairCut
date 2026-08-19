import { MiniBarChartCard } from "@/components/common/MiniBarChartCard";
import type { PayrollMonthStat, PayrollYearlyOverview } from "@/features/payroll/types";
import { formatVND } from "@/utils";
import styles from "./PayrollYearlyCharts.module.css";

const EMPTY_MONTHS: PayrollMonthStat[] = Array.from({ length: 12 }, (_, i) => ({
  month: i + 1,
  hasPayroll: false,
  baseSalary: 0,
  netSalary: 0,
  isPaid: false,
  totalOrders: 0,
  totalOrderValueVND: 0,
  totalOrderValueUSD: 0,
  totalCommission: 0,
}));

const monthTick = (month: number) => `Th${month}`;
const monthLabel = (month: number) => `Tháng ${month}`;
const millionsTick = (value: number) => `${Math.round(value / 1000000)}tr`;

type PayrollYearlyChartsProps = {
  data?: PayrollYearlyOverview;
};

/** 3 biểu đồ THEO THÁNG cho năm đang chọn — lương thực nhận, doanh số bán
 * hàng và số đơn hàng — dùng khi trang Tiền lương không lọc theo 1 tháng cụ
 * thể (xem PayrollMonthlyCharts cho chế độ theo ngày). Cùng data với
 * PayrollYearlyStats (GET /payrolls/me/yearly-overview). */
export function PayrollYearlyCharts({ data }: PayrollYearlyChartsProps) {
  const months = data?.months ?? EMPTY_MONTHS;
  const highestMonth = data?.summary.highestMonth?.month;
  const lowestMonth = data?.summary.lowestMonth?.month;

  return (
    <div className={styles.chartsGrid}>
      <MiniBarChartCard
        title="Lương thực nhận theo tháng"
        seriesName="Lương thực nhận"
        data={months}
        xKey="month"
        dataKey="netSalary"
        xTickFormatter={monthTick}
        labelFormatter={monthLabel}
        valueFormatter={formatVND}
        yTickFormatter={millionsTick}
        cellColor={(m) =>
          m.month === highestMonth
            ? "var(--status-green-text)"
            : m.month === lowestMonth
              ? "var(--status-red-text)"
              : "var(--color-primary)"
        }
      />
      <MiniBarChartCard
        title="Doanh số bán hàng theo tháng (VNĐ)"
        seriesName="Doanh số"
        data={months}
        xKey="month"
        dataKey="totalOrderValueVND"
        xTickFormatter={monthTick}
        labelFormatter={monthLabel}
        valueFormatter={formatVND}
        yTickFormatter={millionsTick}
        color="var(--status-blue-text)"
      />
      <MiniBarChartCard
        title="Số đơn hàng theo tháng"
        seriesName="Số đơn hàng"
        data={months}
        xKey="month"
        dataKey="totalOrders"
        xTickFormatter={monthTick}
        labelFormatter={monthLabel}
        valueFormatter={(value) => `${value} đơn`}
        allowDecimals={false}
      />
    </div>
  );
}
