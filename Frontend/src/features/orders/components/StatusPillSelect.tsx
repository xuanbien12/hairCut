import { DownOutlined } from "@ant-design/icons";
import { Dropdown } from "antd";
import styles from "./StatusPillSelect.module.css";

export type StatusPillColor = "default" | "blue" | "green" | "red";

type StatusPillSelectProps<T extends string> = {
  value: T;
  options: { label: string; value: T }[];
  colorMap: Record<T, StatusPillColor>;
  onChange: (value: T) => void;
};

/**
 * Compact colored dropdown for changing order/delivery status inline in a
 * table row. Renders as a self-contained pill (bg + border + text all tied
 * to the status's semantic color via --status-*-bg/border/text in
 * theme.css) instead of an antd Select-with-Tag-inside — that combo left 2
 * competing borders (the Select's own theme-accent border fighting the
 * status Tag's color), which looked broken once the pink theme's
 * colorBorder went pink (a "completed" pill showing a pink outline around
 * green text). The pill's color is entirely independent of the active
 * accent theme, so it stays correct in white/pink/black alike.
 */
export function StatusPillSelect<T extends string>({
  value,
  options,
  colorMap,
  onChange,
}: StatusPillSelectProps<T>) {
  const currentLabel = options.find((o) => o.value === value)?.label ?? value;
  const color = colorMap[value];

  return (
    <Dropdown
      trigger={["click"]}
      menu={{
        selectedKeys: [value],
        items: options.map((o) => ({ key: o.value, label: o.label })),
        onClick: ({ key }) => onChange(key as T),
      }}
    >
      <button
        type="button"
        className={`${styles.pill} ${styles[color]}`}
      >
        {currentLabel}
        <DownOutlined className={styles.pillIcon} />
      </button>
    </Dropdown>
  );
}
