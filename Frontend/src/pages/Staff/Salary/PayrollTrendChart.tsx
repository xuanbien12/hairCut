import { Select, Typography } from "antd";
import { useState } from "react";
import { MiniLineChartCard } from "@/components/common/MiniLineChartCard";
import { useMyYearlyOverview } from "@/features/payroll/hooks/useMyYearlyOverview";
import type { PayrollMonthStat } from "@/features/payroll/types";
import { formatVND } from "@/utils";
import styles from "./PayrollTrendChart.module.css";

const { Title } = Typography;

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const year = CURRENT_YEAR - i;
  return { label: `Năm ${year}`, value: year };
});

type Metric = "netSalary" | "totalCommission";

const METRIC_OPTIONS: { label: string; value: Metric }[] = [
  { label: "Lương thực nhận", value: "netSalary" },
  { label: "Hoa hồng", value: "totalCommission" },
];

const METRIC_META: Record<Metric, { title: string; color: string }> = {
  netSalary: { title: "Lương thực nhận theo tháng", color: "var(--status-green-text)" },
  totalCommission: { title: "Hoa hồng theo tháng", color: "var(--color-primary)" },
};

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

/** Xu hướng lương thực nhận/hoa hồng theo tháng, cho 1 năm tự chọn — độc lập
 * với bộ lọc năm/tháng ở đầu trang Tiền lương (luôn hiện dù trang đang xem
 * theo tháng hay theo năm), vì mục đích là so sánh xu hướng CẢ NĂM chứ không
 * phụ thuộc tháng đang chọn ở trên. Gọi lại GET /payrolls/me/yearly-overview
 * (giống PayrollYearlyStats/Charts) với năm riêng của chính khối này. */
export function PayrollTrendChart() {
  const [metric, setMetric] = useState<Metric>("netSalary");
  const [year, setYear] = useState(CURRENT_YEAR);
  const { data } = useMyYearlyOverview(year);
  const months = data?.months ?? EMPTY_MONTHS;
  const meta = METRIC_META[metric];

  return (
    <div className={styles.wrapper}>
      <Title level={4} className={styles.title}>
        Xu hướng theo tháng
      </Title>

      <div className={styles.filters}>
        <Select<Metric>
          className={styles.filterSelect}
          value={metric}
          options={METRIC_OPTIONS}
          onChange={setMetric}
        />
        <Select
          className={styles.filterSelect}
          value={year}
          options={YEAR_OPTIONS}
          onChange={setYear}
        />
      </div>

      <MiniLineChartCard
        title={meta.title}
        seriesName={METRIC_OPTIONS.find((o) => o.value === metric)?.label ?? ""}
        data={months}
        xKey="month"
        dataKey={metric}
        xTickFormatter={monthTick}
        labelFormatter={monthLabel}
        valueFormatter={formatVND}
        yTickFormatter={millionsTick}
        color={meta.color}
      />
    </div>
  );
}
