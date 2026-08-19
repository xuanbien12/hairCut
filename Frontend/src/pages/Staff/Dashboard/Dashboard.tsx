import {
  CheckCircleOutlined,
  ShoppingOutlined,
  SyncOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { Select, Skeleton, Typography } from "antd";
import { useState } from "react";
import { MiniBarChartCard } from "@/components/common/MiniBarChartCard";
import { StatCard } from "@/components/common/StatCard";
import { CustomerOrdersModal } from "@/features/customers/components/CustomerOrdersModal";
import { useTopCustomers } from "@/features/customers/hooks/useTopCustomers";
import type { TopCustomerRow } from "@/features/customers/types";
import { useOrderDashboardSummary } from "@/features/orders/hooks/useOrderDashboardSummary";
import { formatUSD, formatVND } from "@/utils";
import { TopCustomersCard } from "./TopCustomersCard";
import styles from "./Dashboard.module.css";

const { Title } = Typography;

const CURRENT_YEAR = new Date().getFullYear();
const CURRENT_MONTH = new Date().getMonth() + 1;
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const year = CURRENT_YEAR - i;
  return { label: `Năm ${year}`, value: year };
});
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  label: `Tháng ${i + 1}`,
  value: i + 1,
}));

const monthTick = (month: number) => `Th${month}`;
const monthLabel = (month: number) => `Tháng ${month}`;
const dayTick = (day: number) => `${day}`;
const dayLabel = (day: number) => `Ngày ${day}`;
const millionsTick = (value: number) => `${Math.round(value / 1000000)}tr`;

/**
 * Dashboard nhân viên — số liệu toàn hệ thống (đơn hàng/khách hàng không bị
 * giới hạn theo salesperson, khớp phạm vi trang Orders/Customers), không
 * dùng GET /users (admin-only) như bản cũ — đó là lý do dashboard cũ luôn
 * trắng/lỗi 403 khi đăng nhập bằng tài khoản role "user".
 *
 * Bộ lọc năm/tháng ở đầu trang áp dụng cho TOÀN BỘ phần bên dưới (thống kê
 * + biểu đồ + top khách hàng), cùng quy ước với trang Tiền lương: không
 * chọn tháng ("Tất cả các tháng") → xu hướng theo THÁNG trong năm; chọn 1
 * tháng cụ thể → xu hướng theo NGÀY trong tháng đó. Mặc định vào trang là
 * năm + tháng hiện tại.
 */
export function Dashboard() {
  const [year, setYear] = useState(CURRENT_YEAR);
  const [month, setMonth] = useState<number | undefined>(CURRENT_MONTH);
  const [selectedCustomer, setSelectedCustomer] = useState<TopCustomerRow | null>(null);

  const { data: orderSummary, isLoading: isOrderLoading } = useOrderDashboardSummary(year, month);
  const { data: topCustomers, isLoading: isTopLoading } = useTopCustomers(5, year, month);

  const status = orderSummary?.statusBreakdown;
  const isLoading = isOrderLoading || isTopLoading;
  const isDayMode = orderSummary?.granularity === "day";
  const periodLabel = isDayMode ? `Tháng ${month}/${year}` : `${year}`;

  return (
    <div>
      <Title level={3}>Tổng quan</Title>

      <div className={styles.filters}>
        <Select
          className={styles.filterSelect}
          value={year}
          options={YEAR_OPTIONS}
          onChange={setYear}
        />
        <Select
          allowClear
          placeholder="Tất cả các tháng"
          className={styles.filterSelect}
          value={month}
          options={MONTH_OPTIONS}
          onChange={setMonth}
        />
      </div>

      {isLoading ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : (
        <>
          <div className={styles.statsGrid}>
            <StatCard
              icon={<ShoppingOutlined />}
              label="Tổng đơn hàng"
              value={(orderSummary?.totalOrders ?? 0).toLocaleString("vi-VN")}
            />
            <StatCard
              tone="blue"
              icon={<SyncOutlined />}
              label="Đang xử lý"
              value={(status?.processing ?? 0).toLocaleString("vi-VN")}
            />
            <StatCard
              tone="green"
              icon={<CheckCircleOutlined />}
              label="Hoàn thành"
              value={(status?.completed ?? 0).toLocaleString("vi-VN")}
            />
            <StatCard
              icon={<TeamOutlined />}
              label="Tổng khách hàng"
              value={(topCustomers?.totalCustomers ?? 0).toLocaleString("vi-VN")}
            />
          </div>

          <div className={styles.chartsGrid}>
            <MiniBarChartCard
              title={`Đơn hàng theo ${isDayMode ? "ngày" : "tháng"} (${periodLabel})`}
              seriesName="Số đơn hàng"
              data={orderSummary?.trend ?? []}
              xKey="key"
              dataKey="totalOrders"
              xTickFormatter={isDayMode ? dayTick : monthTick}
              labelFormatter={isDayMode ? dayLabel : monthLabel}
              valueFormatter={(value) => `${value} đơn`}
              allowDecimals={false}
            />
            <MiniBarChartCard
              title={`Doanh thu theo ${isDayMode ? "ngày" : "tháng"} (VNĐ, ${periodLabel})`}
              seriesName="Doanh thu"
              data={orderSummary?.trend ?? []}
              xKey="key"
              dataKey="totalRevenueVND"
              xTickFormatter={isDayMode ? dayTick : monthTick}
              labelFormatter={isDayMode ? dayLabel : monthLabel}
              valueFormatter={formatVND}
              yTickFormatter={millionsTick}
              color="var(--status-blue-text)"
            />
          </div>

          <div className={styles.topGrid}>
            <TopCustomersCard
              title="Khách hàng mua nhiều lần nhất"
              rows={topCustomers?.byFrequency ?? []}
              valueKey="totalOrders"
              formatValue={(value) => `${value} đơn`}
              color="var(--color-primary)"
              onSelectCustomer={setSelectedCustomer}
            />
            <TopCustomersCard
              title="Khách hàng mua đơn giá trị lớn nhất"
              rows={topCustomers?.byValue ?? []}
              valueKey="totalValueVND"
              formatValue={(_value, row) => formatUSD(row.totalValueUSD)}
              secondaryValue={(row) => formatVND(row.totalValueVND)}
              color="var(--status-green-text)"
              onSelectCustomer={setSelectedCustomer}
            />
          </div>
        </>
      )}

      <CustomerOrdersModal
        open={selectedCustomer !== null}
        customer={
          selectedCustomer
            ? { id: selectedCustomer.customerId, name: selectedCustomer.name }
            : null
        }
        onCancel={() => setSelectedCustomer(null)}
      />
    </div>
  );
}
