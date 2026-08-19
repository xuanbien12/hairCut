import { DeleteButton } from "@/components/common/DeleteButton";
import { Button } from "@/components/ui/Button";
import {
  useBulkUpsertMySalaryConfigs,
  useDeleteMySalaryConfig,
} from "@/features/salaryConfig/hooks/useSalaryConfigMutations";
import { useMySalaryConfigs } from "@/features/salaryConfig/hooks/useSalaryConfigs";
import type {
  SalaryConfig,
  SalaryConfigListParams,
} from "@/features/salaryConfig/types";
import { extractErrorMessage, formatVND } from "@/utils";
import { message, Select, Table, Typography } from "antd";
import { useState } from "react";
import styles from "./SalaryConfig.module.css";
import {
  SalaryConfigFormModal,
  type SalaryConfigFormValues,
} from "./SalaryConfigFormModal";

const { Title, Paragraph } = Typography;

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const year = CURRENT_YEAR - i;
  return { label: `Năm ${year}`, value: year };
});

const COLUMNS = (
  onDelete: (config: SalaryConfig) => void,
  deletingId?: string,
) => [
  {
    title: "Kỳ áp dụng",
    key: "period",
    render: (_: unknown, record: SalaryConfig) =>
      `Tháng ${record.month}/${record.year}`,
  },
  {
    title: "Lương cơ bản",
    dataIndex: "baseSalary",
    key: "baseSalary",
    render: formatVND,
  },
  {
    title: "Hành động",
    key: "actions",
    render: (_: unknown, record: SalaryConfig) => (
      <DeleteButton
        title="Xóa cấu hình lương này?"
        confirmLoading={deletingId === record.id}
        onConfirm={() => onDelete(record)}
      />
    ),
  },
];

/** Tự cấu hình lương cơ bản của chính mình theo tháng — nguồn mà
 * payroll.service dùng để snapshot baseSalary khi admin tạo bảng lương cho
 * mình (xem docApi/salary-config.md). Chỉ xem/sửa được cấu hình của bản
 * thân, không thấy của người khác. */
export function SalaryConfig() {
  const [filters, setFilters] = useState<SalaryConfigListParams>({
    year: CURRENT_YEAR,
    page: 1,
    limit: 20,
  });
  const { data, isLoading, isFetching } = useMySalaryConfigs(filters);
  const bulkUpsert = useBulkUpsertMySalaryConfigs();
  const deleteConfig = useDeleteMySalaryConfig();
  const [formOpen, setFormOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string>();

  function handleSubmit(values: SalaryConfigFormValues) {
    const from = Math.min(values.fromMonth, values.toMonth);
    const to = Math.max(values.fromMonth, values.toMonth);
    const periods = Array.from({ length: to - from + 1 }, (_, i) => ({
      month: from + i,
      year: values.year,
    }));

    bulkUpsert.mutate(
      { baseSalary: values.baseSalary, periods },
      {
        onSuccess: () => {
          message.success("Cấu hình lương thành công");
          setFormOpen(false);
        },
        onError: (err) =>
          message.error(extractErrorMessage(err, "Cấu hình lương thất bại. Vui lòng thử lại.")),
      },
    );
  }

  function handleDelete(config: SalaryConfig) {
    setDeletingId(config.id);
    deleteConfig.mutate(config.id, {
      onSuccess: () => message.success("Đã xóa cấu hình lương"),
      onError: (err) => message.error(extractErrorMessage(err, "Xóa thất bại. Vui lòng thử lại.")),
      onSettled: () => setDeletingId(undefined),
    });
  }

  return (
    <div>
      <Title level={3}>Cấu hình lương cơ bản</Title>
      <Paragraph type="secondary">
        Cấu hình lương cơ bản của chính bạn theo từng tháng — đây là mức lương
        admin sẽ dùng khi lập bảng lương cho bạn. Tăng lương từ tháng nào thì
        cấu hình lại từ tháng đó, các bảng lương đã lập trước đó không đổi.
      </Paragraph>

      <div className="flex justify-between items-center">
        <Select
          className={styles.yearSelect}
          value={filters.year}
          options={YEAR_OPTIONS}
          onChange={(year) =>
            setFilters((prev) => ({ ...prev, year, page: 1 }))
          }
        />
        <Button type="primary" onClick={() => setFormOpen(true)}>
          Cấu hình lương
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={COLUMNS(handleDelete, deletingId)}
        dataSource={data?.items}
        loading={isLoading || isFetching}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: data?.pagination.page ?? filters.page,
          pageSize: data?.pagination.limit ?? filters.limit,
          total: data?.pagination.total,
          onChange: (page, pageSize) =>
            setFilters((prev) => ({ ...prev, page, limit: pageSize })),
        }}
      />

      <SalaryConfigFormModal
        open={formOpen}
        loading={bulkUpsert.isPending}
        onCancel={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
