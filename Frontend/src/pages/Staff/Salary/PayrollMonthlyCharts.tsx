import { useMemo } from "react";
import { MiniBarChartCard } from "@/components/common/MiniBarChartCard";
import type { PayrollMonthOverview } from "@/features/payroll/types";
import { formatVND } from "@/utils";
import styles from "./PayrollYearlyCharts.module.css";

type DayStat = {
  day: number;
  totalOrders: number;
  totalOrderValueVND: number;
  totalCommission: number;
};

function groupOrdersByDay(
  orders: PayrollMonthOverview["orders"] | undefined,
  year: number,
  month: number,
): DayStat[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const days: DayStat[] = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    totalOrders: 0,
    totalOrderValueVND: 0,
    totalCommission: 0,
  }));

  orders?.forEach((order) => {
    const day = new Date(order.createdAt).getDate();
    const bucket = days[day - 1];
    if (!bucket) return;
    bucket.totalOrders += 1;
    bucket.totalOrderValueVND += order.summary.totalVND;
    bucket.totalCommission += order.commission;
  });

  return days;
}

const dayTick = (day: number) => `${day}`;
const dayLabel = (day: number) => `Ngày ${day}`;
const millionsTick = (value: number) => `${Math.round(value / 1000000)}tr`;

type PayrollMonthlyChartsProps = {
  data?: PayrollMonthOverview;
  year: number;
  month: number;
};

/** 3 biểu đồ THEO NGÀY trong 1 tháng — dùng khi trang Tiền lương đang lọc
 * theo 1 tháng cụ thể. Lương thực nhận không có ở đây (bảng lương là số
 * liệu theo tháng, không chia được theo ngày) — thay bằng Hoa hồng theo
 * ngày, vì hoa hồng tính trực tiếp từ từng đơn hàng nên có granularity
 * ngày. Gộp trực tiếp từ `data.orders` (đã có sẵn từ GET
 * /payrolls/me/overview) — không cần gọi thêm API. */
export function PayrollMonthlyCharts({ data, year, month }: PayrollMonthlyChartsProps) {
  const days = useMemo(() => groupOrdersByDay(data?.orders, year, month), [data?.orders, year, month]);

  return (
    <div className={styles.chartsGrid}>
      <MiniBarChartCard
        title="Hoa hồng theo ngày"
        seriesName="Hoa hồng"
        data={days}
        xKey="day"
        dataKey="totalCommission"
        xTickFormatter={dayTick}
        labelFormatter={dayLabel}
        valueFormatter={formatVND}
        yTickFormatter={millionsTick}
        color="var(--status-green-text)"
      />
      <MiniBarChartCard
        title="Doanh số bán hàng theo ngày (VNĐ)"
        seriesName="Doanh số"
        data={days}
        xKey="day"
        dataKey="totalOrderValueVND"
        xTickFormatter={dayTick}
        labelFormatter={dayLabel}
        valueFormatter={formatVND}
        yTickFormatter={millionsTick}
        color="var(--status-blue-text)"
      />
      <MiniBarChartCard
        title="Số đơn hàng theo ngày"
        seriesName="Số đơn hàng"
        data={days}
        xKey="day"
        dataKey="totalOrders"
        xTickFormatter={dayTick}
        labelFormatter={dayLabel}
        valueFormatter={(value) => `${value} đơn`}
        allowDecimals={false}
      />
    </div>
  );
}
