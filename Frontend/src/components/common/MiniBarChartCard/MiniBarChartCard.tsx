import { Typography } from "antd";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import styles from "./MiniBarChartCard.module.css";

const { Title } = Typography;

const TOOLTIP_STYLE = {
  background: "var(--color-bg)",
  border: "1px solid var(--color-border)",
  borderRadius: 10,
  color: "var(--color-text)",
  fontSize: 13,
};

const AXIS_TICK = { fill: "var(--color-text-muted)", fontSize: 12 };

type MiniBarChartCardProps<T extends Record<string, unknown>> = {
  title: string;
  data: T[];
  /** Field holding the x-axis category (e.g. month number, day number). */
  xKey: Extract<keyof T, string>;
  /** Field holding the bar value. */
  dataKey: Extract<keyof T, string>;
  xTickFormatter: (x: number) => string;
  labelFormatter: (x: number) => string;
  valueFormatter: (value: number) => string;
  yTickFormatter?: (value: number) => string;
  allowDecimals?: boolean;
  /** Flat bar color. Ignored if `cellColor` is passed. */
  color?: string;
  /** Per-bar color override — e.g. highlight the highest/lowest bar differently. */
  cellColor?: (item: T) => string;
  /** Series name shown in the tooltip — without this, recharts falls back to
   * the raw `dataKey` field name (e.g. "netSalary") instead of Vietnamese text. */
  seriesName: string;
};

/**
 * Shared "1 metric by category" bar chart card (title + recharts BarChart),
 * used across the salary overview (by month / by day) so every chart looks
 * and behaves identically instead of ~60 lines of recharts JSX repeated per
 * chart. Colors are CSS vars so it stays correct across all 3 themes.
 */
export function MiniBarChartCard<T extends Record<string, unknown>>({
  title,
  data,
  xKey,
  dataKey,
  xTickFormatter,
  labelFormatter,
  valueFormatter,
  yTickFormatter,
  allowDecimals = true,
  color = "var(--color-primary)",
  cellColor,
  seriesName,
}: MiniBarChartCardProps<T>) {
  return (
    <div className={styles.card}>
      <Title level={5} className={styles.title}>
        {title}
      </Title>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ left: 4, right: 4 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border)" />
          <XAxis
            dataKey={xKey}
            tickFormatter={xTickFormatter}
            tick={AXIS_TICK}
            axisLine={{ stroke: "var(--color-border)" }}
            tickLine={false}
          />
          <YAxis
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            allowDecimals={allowDecimals}
            tickFormatter={yTickFormatter}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            cursor={{ fill: "var(--color-surface)" }}
            formatter={(value) => valueFormatter(Number(value))}
            labelFormatter={(x) => labelFormatter(Number(x))}
          />
          <Bar dataKey={dataKey} name={seriesName} radius={[6, 6, 0, 0]} maxBarSize={36} fill={color}>
            {cellColor
              ? data.map((item, index) => <Cell key={index} fill={cellColor(item)} />)
              : null}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
