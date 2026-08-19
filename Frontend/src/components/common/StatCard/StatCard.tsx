import type { ReactNode } from "react";
import styles from "./StatCard.module.css";

export type StatCardTone = "primary" | "default" | "blue" | "green" | "red";

type StatCardProps = {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  /** Optional 2nd line under value — e.g. the same amount in another currency. */
  hint?: ReactNode;
  /** Icon badge color — "primary" (default) uses the theme accent; the rest
   * reuse the semantic status palette (--status-*), e.g. to tint an order-status
   * count card the same green/blue/red used elsewhere for that status. */
  tone?: StatCardTone;
  /** Tint the whole card background (not just the icon badge) with the tone
   * color, for the rare card that should stand out from the rest of its grid. */
  highlight?: boolean;
  /** When set, the card becomes clickable (button semantics + keyboard support) —
   * e.g. to open a detail view for the number shown. */
  onClick?: () => void;
};

/**
 * Shared stat-block card (icon badge + label + value) used across overview
 * screens (customer order history, salary overview, dashboard...). Wrap a
 * set of these in your own CSS grid — this component only owns the single
 * card's look.
 */
export function StatCard({
  icon,
  label,
  value,
  hint,
  tone = "primary",
  highlight = false,
  onClick,
}: StatCardProps) {
  return (
    <div
      className={`${styles.card} ${highlight ? styles[`cardTone-${tone}`] : ""} ${onClick ? styles.clickable : ""}`}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className={`${styles.iconWrap} ${styles[`tone-${tone}`]}`}>{icon}</div>
      <div className={styles.body}>
        <div className={styles.label}>{label}</div>
        <div className={styles.value}>{value}</div>
        {hint ? <div className={styles.hint}>{hint}</div> : null}
      </div>
    </div>
  );
}
