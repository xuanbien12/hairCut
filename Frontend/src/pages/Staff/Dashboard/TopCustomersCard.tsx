import { Typography } from "antd";
import type { TopCustomerRow } from "@/features/customers/types";
import styles from "./TopCustomersCard.module.css";

const { Title } = Typography;

type TopCustomersCardProps = {
  title: string;
  rows: TopCustomerRow[];
  valueKey: "totalOrders" | "totalValueVND";
  /** Nhận cả giá trị theo valueKey (dùng cho thanh tỉ lệ) lẫn cả dòng — cho
   * phép hiển thị một field khác valueKey (VD: quy đổi USD thay vì VNĐ). */
  formatValue: (value: number, row: TopCustomerRow) => string;
  /** Dòng giá trị phụ, hiển thị nhỏ dưới formatValue (VD: quy đổi USD). */
  secondaryValue?: (row: TopCustomerRow) => string | undefined;
  color: string;
  onSelectCustomer: (row: TopCustomerRow) => void;
};

/**
 * 1 bảng xếp hạng khách hàng — dùng 2 lần ở Dashboard: "mua nhiều lần
 * nhất" (valueKey=totalOrders) và "mua đơn giá trị lớn nhất"
 * (valueKey=totalValueVND). Chỉ tối đa 5 dòng (limit ở useTopCustomers) nên
 * dùng danh sách xếp hạng (số thứ tự + thanh tỉ lệ ngay trong dòng) thay vì
 * biểu đồ trục XY — với top 5, biểu đồ cột có trục số (kiểu 0/0.5/1/1.5)
 * chỉ tốn diện tích và khó đọc hơn 1 list đơn giản. Bấm 1 dòng mở
 * CustomerOrdersModal, giống hệt nút "Xem đơn hàng" ở trang Khách hàng.
 */
export function TopCustomersCard({
  title,
  rows,
  valueKey,
  formatValue,
  secondaryValue,
  color,
  onSelectCustomer,
}: TopCustomersCardProps) {
  const maxValue = Math.max(...rows.map((row) => row[valueKey]), 1);

  return (
    <div className={styles.card}>
      <Title level={5} className={styles.title}>
        {title}
      </Title>

      {rows.length === 0 ? (
        <div className={styles.empty}>Chưa có dữ liệu</div>
      ) : (
        <div className={styles.list}>
          {rows.map((row, index) => (
            <button
              type="button"
              key={row.customerId}
              className={styles.row}
              onClick={() => onSelectCustomer(row)}
            >
              <span className={`${styles.rank} ${index < 3 ? styles.rankTop : ""}`}>
                {index + 1}
              </span>
              <div className={styles.info}>
                <div className={styles.nameLine}>
                  <span className={styles.name}>{row.name}</span>
                  <span className={styles.valueGroup}>
                    <span className={styles.value}>{formatValue(row[valueKey], row)}</span>
                    {secondaryValue?.(row) ? (
                      <span className={styles.valueSecondary}>({secondaryValue(row)})</span>
                    ) : null}
                  </span>
                </div>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{ width: `${(row[valueKey] / maxValue) * 100}%`, background: color }}
                  />
                </div>
                <div className={styles.meta}>
                  {row.phone || "—"} · Mua gần nhất{" "}
                  {new Date(row.lastPurchaseAt).toLocaleDateString("vi-VN")}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
