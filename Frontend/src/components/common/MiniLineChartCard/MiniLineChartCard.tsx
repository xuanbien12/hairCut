import { Typography } from "antd";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import styles from "./MiniLineChartCard.module.css";

const { Title } = Typography;

const TOOLTIP_STYLE = {
  background: "var(--color-bg)",
  border: "1px solid var(--color-border)",
  borderRadius: 10,
  color: "var(--color-text)",
  fontSize: 13,
};

const AXIS_TICK = { fill: "var(--color-text-muted)", fontSize: 12 };

type MiniLineChartCardProps<T extends Record<string, unknown>> = {
  title: string;
  data: T[];
  /** Field holding the x-axis category (e.g. month number). */
  xKey: Extract<keyof T, string>;
  /** Field holding the line value. */
  dataKey: Extract<keyof T, string>;
  xTickFormatter: (x: number) => string;
  labelFormatter: (x: number) => string;
  valueFormatter: (value: number) => string;
  yTickFormatter?: (value: number) => string;
  allowDecimals?: boolean;
  color?: string;
  /** Series name shown in the tooltip — without this, recharts falls back to
   * the raw `dataKey` field name instead of Vietnamese text. */
  seriesName: string;
};

/**
 * Shared "1 metric by category over time" line chart card — sibling of
 * MiniBarChartCard for trend views (e.g. 1 year across 12 months) where a
 * line reads more naturally than bars. Same card shell/tooltip/axis styling
 * so it looks like part of the same chart family.
 */
export function MiniLineChartCard<T extends Record<string, unknown>>({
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
  seriesName,
}: MiniLineChartCardProps<T>) {
  return (
    <div className={styles.card}>
      <Title level={5} className={styles.title}>
        {title}
      </Title>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ left: 4, right: 4 }}>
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
            cursor={{ stroke: "var(--color-border)", strokeWidth: 1 }}
            formatter={(value) => valueFormatter(Number(value))}
            labelFormatter={(x) => labelFormatter(Number(x))}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            name={seriesName}
            stroke={color}
            strokeWidth={2}
            dot={{ r: 4, fill: color, strokeWidth: 0 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
