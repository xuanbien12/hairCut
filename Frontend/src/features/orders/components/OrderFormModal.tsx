import { CustomerOrdersModal } from "@/features/customers/components/CustomerOrdersModal";
import { useCustomer } from "@/features/customers/hooks/useCustomer";
import { useCustomers } from "@/features/customers/hooks/useCustomers";
import { uploadImage } from "@/features/uploads/api";
import { useDebouncedValue } from "@/hooks";
import { extractErrorMessage, formatUSD, formatVND } from "@/utils";
import { CloseOutlined, PlusOutlined, ShoppingOutlined } from "@ant-design/icons";
import type { UploadFile } from "antd";
import {
  Alert,
  Button,
  Col,
  DatePicker,
  Divider,
  Drawer,
  Form,
  Image,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Timeline,
  Tooltip,
  Typography,
  Upload,
} from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useMemo, useState } from "react";
import {
  DELIVERY_STATUS_COLORS,
  DELIVERY_STATUS_OPTIONS,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_OPTIONS,
} from "../constants";
import type { CreateOrderPayload, Order, UpdateOrderPayload } from "../types";
import styles from "./OrderFormModal.module.css";

const { TextArea } = Input;
const { Text } = Typography;

/** Số mục lịch sử hiển thị ngay trong form — nhiều hơn thì thu gọn, xem đầy đủ qua Drawer. */
const HISTORY_PREVIEW_LIMIT = 5;

/** Tỉ giá chọn theo đơn vị nghìn (20 -> 20.000đ/USD ... 30 -> 30.000đ/USD) —
 * form vẫn lưu/gửi giá trị đầy đủ (nhân 1000) qua normalize/getValueProps. */
const EXCHANGE_RATE_OPTIONS = Array.from({ length: 11 }, (_, i) => {
  const value = 20 + i;
  return { label: `${value}.000 đ/USD`, value };
});

export type OrderFormValues = {
  orderId?: string;
  /** Chỉ dùng ở mode create — cho phép nhập đơn quá khứ. */
  createdAt?: Dayjs | null;
  customer: { name: string; phone?: string; note?: string };
  source?: string;
  /** Phí vận chuyển, tính bằng USD. */
  shipping?: number;
  /** Số tiền khách trả, tính bằng USD. */
  totalUSD: number;
  /** Tỉ giá riêng cho đơn này — mỗi khu vực bán có thể khác nhau. */
  exchangeRate: number;
  commissionPercent?: number;
  /** Số tiền khách đã trả, tính bằng USD. */
  paidAmount?: number;
  /** Số điểm khách dùng — chỉ lưu lại để tra cứu, không tự quy đổi ra USD. */
  pointsUsed?: number;
  /** Số tiền giảm giá (USD) nhập tay, độc lập với pointsUsed. */
  discountUSD?: number;
  deliveryDate?: Dayjs | null;
  notes?: string;
};

type SelectedCustomer = {
  id: string;
  name: string;
  phone?: string;
  points?: number;
  source?: string;
};

/** Ảnh mới chọn — chỉ preview local (blob URL), chưa upload lên backend. */
type PendingImage = { uid: string; file: File; previewUrl: string };

type OrderFormModalProps = {
  open: boolean;
  mode: "create" | "edit";
  initialOrder?: Order | null;
  loading?: boolean;
  onCancel: () => void;
  onSubmit: (payload: CreateOrderPayload | UpdateOrderPayload) => void;
};

function timelineDotColor(tagColor: string) {
  return tagColor === "default" ? "gray" : tagColor;
}

function buildTimelineItems(
  entries: Order["statusHistory"],
  isDelivery: boolean,
) {
  const options = isDelivery ? DELIVERY_STATUS_OPTIONS : ORDER_STATUS_OPTIONS;
  const colors = isDelivery ? DELIVERY_STATUS_COLORS : ORDER_STATUS_COLORS;
  return entries.map((entry) => {
    const label =
      options.find((o) => o.value === entry.value)?.label ?? entry.value;
    return {
      color: timelineDotColor(colors[entry.value as keyof typeof colors]),
      children: (
        <div>
          <div>{label}</div>
          <Text type="secondary" className={styles.historyMeta}>
            {new Date(entry.changedAt).toLocaleString("vi-VN")}
            {entry.changedBy?.name ? ` · ${entry.changedBy.name}` : ""}
          </Text>
        </div>
      ),
    };
  });
}

/** Shared create/edit modal for staff order management. */
export function OrderFormModal({
  open,
  mode,
  initialOrder,
  loading,
  onCancel,
  onSubmit,
}: OrderFormModalProps) {
  const [form] = Form.useForm<OrderFormValues>();
  const watchedTotalUSD = Form.useWatch("totalUSD", form);
  const watchedExchangeRate = Form.useWatch("exchangeRate", form);
  const watchedShipping = Form.useWatch("shipping", form);
  const watchedCommissionPercent = Form.useWatch("commissionPercent", form);
  const watchedPaidAmount = Form.useWatch("paidAmount", form);
  const totalVNDPreview = (watchedTotalUSD ?? 0) * (watchedExchangeRate ?? 0);
  const shippingVNDPreview =
    (watchedShipping ?? 0) * (watchedExchangeRate ?? 0);
  const commissionPreview =
    ((totalVNDPreview - shippingVNDPreview) * (watchedCommissionPercent ?? 0)) /
    100;
  const balancePreviewUSD = (watchedTotalUSD ?? 0) - (watchedPaidAmount ?? 0);

  // Ảnh cũ (đã có URL thật, ở mode edit) và ảnh mới chọn (chỉ preview local,
  // chưa upload) được quản lý tách biệt — chỉ upload thật lên backend lúc
  // submit, tránh tốn ảnh rác trên server nếu người dùng đóng modal giữa chừng.
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]);
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [imageUploading, setImageUploading] = useState(false);
  // Xem ảnh phóng to ngay trong trang (antd Image preview) thay vì để
  // Upload tự mở tab trình duyệt mới khi bấm icon xem ảnh.
  const [previewImage, setPreviewImage] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [customerOrdersModalOpen, setCustomerOrdersModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] =
    useState<SelectedCustomer | null>(null);
  // Hiện/ẩn hàng nhập "Số điểm dùng" — bật tay qua nút "Dùng điểm", hoặc tự
  // bật khi sửa 1 đơn đã có sẵn pointsUsed > 0 (xem khối sync bên dưới).
  const [usePointsRow, setUsePointsRow] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const debouncedSearch = useDebouncedValue(customerSearch, 300);
  const { data: customerResult, isFetching: isSearchingCustomers } =
    useCustomers({
      search: debouncedSearch || undefined,
      limit: 10,
    });
  const customerOptions = useMemo(
    () =>
      (customerResult?.items ?? []).map((c) => ({
        label: c.phone ? `${c.name} · ${c.phone}` : c.name,
        value: c.id,
      })),
    [customerResult],
  );
  // Luôn lấy số điểm mới nhất của khách đang chọn thay vì dùng lại giá trị
  // đã cache lúc tìm kiếm (create mode) hoặc không có sẵn (edit mode — order
  // snapshot không lưu points hiện tại của khách).
  const { data: liveCustomer } = useCustomer(selectedCustomer?.id || undefined);
  const availablePoints = liveCustomer?.points ?? selectedCustomer?.points ?? 0;

  // "Adjust state during render" (react.dev/learn/you-might-not-need-an-effect)
  // instead of an effect: re-sync form + selectedCustomer exactly once per
  // open transition, avoiding the cascading-render setState-in-effect lint.
  // wasOpen luôn khởi tạo false (không lấy theo `open`) vì Orders.tsx remount
  // component này mỗi lần mở modal (key={order?.id ?? 'create'}) — nếu khởi
  // tạo bằng `open`, lần mount đầu open đã là true nên open === wasOpen và
  // khối sync bên dưới không bao giờ chạy, khiến form sửa đơn không fill dữ
  // liệu cũ.
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      if (initialOrder) {
        form.setFieldsValue({
          orderId: initialOrder.orderId,
          customer: {
            name: initialOrder.customer.name,
            phone: initialOrder.customer.phone,
            note: initialOrder.customer.note,
          },
          createdAt: initialOrder.createdAt
            ? dayjs(initialOrder.createdAt)
            : null,
          source: initialOrder.source,
          shipping: initialOrder.summary.shipping,
          totalUSD: initialOrder.summary.totalUSD,
          exchangeRate: initialOrder.summary.exchangeRate,
          commissionPercent: initialOrder.commissionPercent,
          pointsUsed: initialOrder.pointsUsed || undefined,
          discountUSD: initialOrder.discountUSD || undefined,
          deliveryDate: initialOrder.deliveryDate
            ? dayjs(initialOrder.deliveryDate)
            : null,
          notes: initialOrder.notes,
        });
        setSelectedCustomer({
          id: initialOrder.customer.customerId ?? "",
          name: initialOrder.customer.name,
          phone: initialOrder.customer.phone,
        });
        setExistingImageUrls(initialOrder.images ?? []);
        setPendingImages([]);
        setUsePointsRow(
          (initialOrder.pointsUsed ?? 0) > 0 || (initialOrder.discountUSD ?? 0) > 0,
        );
      } else {
        form.resetFields();
        form.setFieldsValue({ createdAt: dayjs() });
        setSelectedCustomer(null);
        setExistingImageUrls([]);
        setPendingImages([]);
        setUsePointsRow(false);
      }
      setCustomerSearch("");
    }
  }

  const imageFileList: UploadFile[] = [
    ...existingImageUrls.map((url) => ({
      uid: url,
      name: url.split("/").pop() ?? "image",
      status: "done" as const,
      url,
    })),
    ...pendingImages.map((p) => ({
      uid: p.uid,
      name: p.file.name,
      status: "done" as const,
      url: p.previewUrl,
    })),
  ];

  function handleSelectImage(file: File) {
    setPendingImages((prev) => [
      ...prev,
      {
        uid: `pending-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      },
    ]);
    return false as const;
  }

  function handleRemoveImage(file: UploadFile) {
    if (existingImageUrls.includes(file.uid)) {
      setExistingImageUrls((prev) => prev.filter((url) => url !== file.uid));
      return;
    }
    setPendingImages((prev) => {
      const target = prev.find((p) => p.uid === file.uid);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.uid !== file.uid);
    });
  }

  function handlePickCustomer(customerId: string) {
    const picked = customerResult?.items.find((c) => c.id === customerId);
    if (!picked) return;
    setSelectedCustomer({
      id: picked.id,
      name: picked.name,
      phone: picked.phone,
      points: picked.points,
      source: picked.source,
    });
    setUsePointsRow(false);
    form.setFieldsValue({
      customer: {
        ...form.getFieldValue("customer"),
        name: picked.name,
        phone: picked.phone,
      },
      source: picked.source,
      pointsUsed: undefined,
      discountUSD: undefined,
    });
  }

  function handleClearCustomer() {
    setSelectedCustomer(null);
    setUsePointsRow(false);
    form.setFieldsValue({
      source: undefined,
      pointsUsed: undefined,
      discountUSD: undefined,
      customer: {
        ...form.getFieldValue("customer"),
        name: undefined,
        phone: undefined,
      },
    });
  }

  async function handleFinish(values: OrderFormValues) {
    let images = existingImageUrls;
    if (pendingImages.length > 0) {
      setImageUploading(true);
      try {
        const uploaded = await Promise.all(
          pendingImages.map((p) =>
            uploadImage(p.file).then((envelope) => envelope.data.url),
          ),
        );
        images = [...existingImageUrls, ...uploaded];
      } catch (err) {
        message.error(
          extractErrorMessage(err, "Tải ảnh lên thất bại. Vui lòng thử lại."),
        );
        return;
      } finally {
        setImageUploading(false);
      }
    }

    const summary = {
      shipping: values.shipping ?? 0,
      totalUSD: values.totalUSD,
      exchangeRate: values.exchangeRate,
    };
    const deliveryDate = values.deliveryDate
      ? values.deliveryDate.toISOString()
      : undefined;
    const customer = {
      ...values.customer,
      customerId: selectedCustomer?.id || undefined,
    };

    if (mode === "create") {
      const payload: CreateOrderPayload = {
        orderId: values.orderId || undefined,
        createdAt: values.createdAt
          ? values.createdAt.toISOString()
          : undefined,
        customer,
        source: values.source,
        summary,
        commissionPercent: values.commissionPercent ?? 0,
        paidAmount: values.paidAmount ?? 0,
        pointsUsed: values.pointsUsed ?? 0,
        discountUSD: values.discountUSD ?? 0,
        deliveryDate,
        notes: values.notes,
        images,
      };
      onSubmit(payload);
    } else {
      const payload: UpdateOrderPayload = {
        customer,
        source: values.source,
        summary,
        commissionPercent: values.commissionPercent ?? 0,
        pointsUsed: values.pointsUsed ?? 0,
        discountUSD: values.discountUSD ?? 0,
        deliveryDate,
        notes: values.notes,
        images,
      };
      onSubmit(payload);
    }
  }

  const sortedHistory = useMemo(() => {
    if (!initialOrder?.statusHistory?.length) return [];
    return [...initialOrder.statusHistory].sort(
      (a, b) =>
        new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
    );
  }, [initialOrder]);
  const orderStatusHistory = useMemo(
    () => sortedHistory.filter((entry) => entry.field === "status"),
    [sortedHistory],
  );
  const deliveryStatusHistory = useMemo(
    () => sortedHistory.filter((entry) => entry.field === "deliveryStatus"),
    [sortedHistory],
  );

  // Đơn đã hoàn thành coi như hồ sơ giao dịch đã chốt — khóa sửa thông tin
  // đơn, chỉ mở lại khi đổi trạng thái đơn sang giá trị khác "completed"
  // (thao tác đó nằm ở cột Trạng thái đơn trên trang danh sách, không qua
  // modal này — xem Orders.tsx).
  const isLocked = mode === "edit" && initialOrder?.status === "completed";

  return (
    <Modal
      open={open}
      title={
        mode === "create"
          ? "Tạo đơn hàng"
          : `Sửa đơn hàng: ${initialOrder?.orderId}`
      }
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading || imageUploading}
      okText={mode === "create" ? "Tạo đơn" : "Lưu thay đổi"}
      okButtonProps={{ disabled: isLocked }}
      cancelText="Hủy"
      destroyOnHidden
      width="100vw"
      wrapClassName={styles.fullscreenModal}
    >
      <div className={styles.bodyWrap}>
        {isLocked ? (
          <Alert
            type="warning"
            showIcon
            className={styles.lockedAlert}
            message="Đơn hàng đã hoàn thành — không thể sửa thông tin đơn."
            description='Đổi "Trạng thái đơn" ở trang danh sách sang giá trị khác "Hoàn thành" để mở khóa chỉnh sửa.'
          />
        ) : null}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          disabled={isLocked}
          className={`${styles.form} ${styles.grid}`}
        >
          <div className={styles.col}>
            <Divider titlePlacement="left" plain>
              Khách hàng
            </Divider>

            {selectedCustomer ? (
              <div className={styles.selectedCustomerCard}>
                <div className={styles.selectedCustomerInfo}>
                  <span className={styles.selectedCustomerName}>
                    {selectedCustomer.name}
                  </span>
                  {selectedCustomer.phone ? (
                    <span className={styles.selectedCustomerPhone}>
                      {selectedCustomer.phone}
                    </span>
                  ) : null}
                </div>
                <div className={styles.selectedCustomerPoints}>
                  <span className={styles.pointsLabel}>Điểm tích lũy</span>
                  <span className={styles.pointsValue}>
                    {availablePoints.toLocaleString("vi-VN")}
                  </span>
                </div>
                <Tooltip title={usePointsRow ? "Bỏ dùng điểm" : "Dùng điểm"}>
                  <Button
                    type={!usePointsRow ? "primary" : "default"}
                    size="small"
                    disabled={availablePoints <= 0}
                    onClick={() => {
                      const next = !usePointsRow;
                      setUsePointsRow(next);
                      if (!next)
                        form.setFieldsValue({
                          pointsUsed: undefined,
                          discountUSD: undefined,
                        });
                    }}
                  >
                    {usePointsRow ? "Bỏ dùng điểm" : "Dùng điểm"}
                  </Button>
                </Tooltip>
                <Tooltip title="Xem đơn hàng">
                  <Button
                    type="text"
                    size="small"
                    icon={<ShoppingOutlined />}
                    onClick={() => setCustomerOrdersModalOpen(true)}
                    aria-label="Xem đơn hàng của khách hàng"
                  />
                </Tooltip>
                <Button
                  type="text"
                  size="small"
                  icon={<CloseOutlined />}
                  onClick={handleClearCustomer}
                  aria-label="Bỏ chọn khách hàng"
                />
              </div>
            ) : null}

            {selectedCustomer && usePointsRow ? (
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item
                    label="Số điểm dùng"
                    name="pointsUsed"
                    tooltip="Chỉ lưu lại để tra cứu — không ảnh hưởng công nợ/hoa hồng của đơn. Tối đa bằng số điểm hiện có của khách."
                    rules={[
                      {
                        validator: (_, value) =>
                          value > availablePoints
                            ? Promise.reject(
                                new Error(
                                  "Số điểm dùng không được vượt quá số điểm hiện có",
                                ),
                              )
                            : Promise.resolve(),
                      },
                    ]}
                  >
                    <InputNumber
                      min={0}
                      max={availablePoints}
                      style={{ width: "100%" }}
                      placeholder="0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Giảm giá quy đổi (USD)"
                    name="discountUSD"
                    tooltip="Tự nhập tay — không tự tính từ số điểm dùng. Chỉ lưu lại để tra cứu, không ảnh hưởng công nợ/hoa hồng."
                  >
                    <InputNumber
                      min={0}
                      step={0.01}
                      style={{ width: "100%" }}
                      placeholder="0"
                    />
                  </Form.Item>
                </Col>
              </Row>
            ) : null}

            {!selectedCustomer ? (
              <Form.Item label="Chọn khách hàng có sẵn (bỏ trống nếu là khách mới)">
                <Select
                  showSearch
                  allowClear
                  placeholder="+ Tìm theo tên hoặc số điện thoại..."
                  filterOption={false}
                  loading={isSearchingCustomers}
                  options={customerOptions}
                  onSearch={setCustomerSearch}
                  onChange={(value) => value && handlePickCustomer(value)}
                  notFoundContent={
                    isSearchingCustomers
                      ? "Đang tìm..."
                      : "Không tìm thấy khách hàng"
                  }
                />
              </Form.Item>
            ) : null}

            <Form.Item
              label="Tên khách hàng"
              name={["customer", "name"]}
              rules={[
                { required: true, message: "Vui lòng nhập tên khách hàng" },
              ]}
            >
              <Input placeholder="Nguyễn Văn A" disabled={!!selectedCustomer} />
            </Form.Item>
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item label="Số điện thoại" name={["customer", "phone"]}>
                  <Input
                    placeholder="09xxxxxxxx"
                    disabled={!!selectedCustomer}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Nguồn khách"
                  name="source"
                  tooltip={
                    selectedCustomer
                      ? "Lấy theo hồ sơ khách hàng đã chọn — sửa ở trang Khách hàng."
                      : undefined
                  }
                >
                  <Input
                    placeholder="Facebook, Zalo, giới thiệu..."
                    disabled={!!selectedCustomer}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="Ghi chú của khách" name={["customer", "note"]}>
              <TextArea
                rows={3}
                placeholder="Giao buổi chiều, cần kiểm tra hàng..."
              />
            </Form.Item>
          </div>

          <div className={`${styles.col} ${styles.colOrder}`}>
            <Divider titlePlacement="left" plain>
              Thông tin đơn hàng
            </Divider>
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  label="Mã đơn"
                  name="orderId"
                  tooltip={
                    mode === "create"
                      ? "Bỏ trống để hệ thống tự sinh dạng ORD-0001"
                      : "Không thể đổi mã đơn sau khi tạo"
                  }
                >
                  <Input
                    placeholder="Tự sinh nếu để trống"
                    disabled={mode === "edit"}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Ngày tạo đơn"
                  name="createdAt"
                  tooltip={
                    mode === "create"
                      ? "Mặc định là hôm nay — đổi ngày để nhập lại đơn quá khứ"
                      : "Không thể đổi ngày tạo đơn sau khi tạo"
                  }
                  rules={
                    mode === "create"
                      ? [
                          {
                            required: true,
                            message: "Vui lòng chọn ngày tạo đơn",
                          },
                        ]
                      : []
                  }
                >
                  <DatePicker
                    style={{ width: "100%" }}
                    format="DD/MM/YYYY"
                    disabled={mode === "edit"}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item label="Ngày giao dự kiến" name="deliveryDate">
                  <DatePicker
                    style={{ width: "100%" }}
                    format="DD/MM/YYYY"
                    placeholder="Chọn ngày giao"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Phí vận chuyển (USD)"
                  name="shipping"
                  tooltip="Phí vận chuyển tính bằng USD — trừ vào tổng tiền trước khi tính hoa hồng."
                >
                  <InputNumber
                    min={0}
                    step={0.01}
                    style={{ width: "100%" }}
                    placeholder="0"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  label="Số tiền đơn hàng (USD)"
                  name="totalUSD"
                  tooltip="Số tiền khách phải trả, tính bằng USD."
                  rules={[
                    { required: true, message: "Vui lòng nhập số tiền (USD)" },
                  ]}
                >
                  <InputNumber
                    min={0}
                    step={0.01}
                    style={{ width: "100%" }}
                    placeholder="0"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Tỉ giá (VNĐ/USD)"
                  name="exchangeRate"
                  tooltip="Mỗi khu vực bán có tỉ giá riêng. Tổng tiền VNĐ = Số tiền (USD) × Tỉ giá — dùng để tính công nợ và lương."
                  rules={[{ required: true, message: "Vui lòng chọn tỉ giá" }]}
                  normalize={(value: number | undefined) =>
                    value !== undefined && value !== null ? value * 1000 : value
                  }
                  getValueProps={(value: number | undefined) => ({
                    value:
                      value !== undefined && value !== null
                        ? value / 1000
                        : undefined,
                  })}
                  extra={
                    <Text type="secondary" className={styles.hint}>
                      Tổng tiền VNĐ ≈ {formatVND(totalVNDPreview)}
                    </Text>
                  }
                >
                  <Select
                    placeholder="Chọn tỉ giá"
                    style={{ width: "100%" }}
                    options={EXCHANGE_RATE_OPTIONS}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  label="% Hoa hồng nhân viên"
                  name="commissionPercent"
                  tooltip="Tiền hoa hồng = (Tổng tiền VNĐ − Phí vận chuyển quy đổi VNĐ) × % này, dùng làm dữ liệu tính lương sau này."
                  rules={[
                    { required: true, message: "Vui lòng nhập % hoa hồng" },
                  ]}
                  extra={
                    <Text type="secondary" className={styles.hint}>
                      ≈ {formatVND(commissionPreview)}
                    </Text>
                  }
                >
                  <InputNumber
                    min={0}
                    max={100}
                    style={{ width: "100%" }}
                    suffix="%"
                    placeholder="0"
                  />
                </Form.Item>
              </Col>
              {mode === "create" ? (
                <Col span={12}>
                  <Form.Item
                    label="Đã thanh toán (USD)"
                    name="paidAmount"
                    tooltip="Không được vượt quá Số tiền (USD) của đơn."
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng nhập số tiền đã thanh toán",
                      },
                      {
                        validator: (_, value) =>
                          value > (watchedTotalUSD ?? 0)
                            ? Promise.reject(
                                new Error(
                                  "Số tiền đã trả không được vượt quá số tiền (USD) của đơn",
                                ),
                              )
                            : Promise.resolve(),
                      },
                    ]}
                    extra={
                      <Text
                        type={balancePreviewUSD > 0 ? "danger" : "secondary"}
                        className={styles.hint}
                      >
                        Công nợ dự kiến: {formatUSD(balancePreviewUSD)}
                      </Text>
                    }
                  >
                    <InputNumber
                      min={0}
                      max={watchedTotalUSD}
                      step={0.01}
                      style={{ width: "100%" }}
                      placeholder="0"
                    />
                  </Form.Item>
                </Col>
              ) : null}
            </Row>

            <Form.Item label="Ghi chú đơn hàng" name="notes">
              <TextArea rows={3} placeholder="Khách VIP..." />
            </Form.Item>
          </div>

          <div className={`${styles.col} ${styles.colMedia}`}>
            <Divider titlePlacement="left" plain>
              Hình ảnh
            </Divider>
            <Form.Item>
              <Upload
                listType="picture-card"
                accept="image/*"
                multiple
                fileList={imageFileList}
                beforeUpload={handleSelectImage}
                onRemove={handleRemoveImage}
                onPreview={(file) => {
                  setPreviewImage(file.url || file.thumbUrl || "");
                  setPreviewOpen(true);
                }}
              >
                {imageFileList.length >= 8 ? null : (
                  <div>
                    <PlusOutlined />
                    <div style={{ marginTop: 8 }}>Tải ảnh</div>
                  </div>
                )}
              </Upload>
              {previewImage ? (
                <Image
                  style={{ display: "none" }}
                  preview={{
                    visible: previewOpen,
                    onVisibleChange: setPreviewOpen,
                  }}
                  src={previewImage}
                />
              ) : null}
            </Form.Item>

            {mode === "edit" && orderStatusHistory.length > 0 ? (
              <>
                <Divider titlePlacement="left" plain>
                  Lịch sử trạng thái đơn
                </Divider>
                <Timeline
                  className={styles.historyTimeline}
                  items={buildTimelineItems(
                    orderStatusHistory.slice(0, HISTORY_PREVIEW_LIMIT),
                    false,
                  )}
                />
                {orderStatusHistory.length > HISTORY_PREVIEW_LIMIT ? (
                  <Button
                    type="link"
                    className={styles.historyMoreBtn}
                    onClick={() => setHistoryDrawerOpen(true)}
                  >
                    Xem thêm (
                    {orderStatusHistory.length - HISTORY_PREVIEW_LIMIT})
                  </Button>
                ) : null}
              </>
            ) : null}

            {mode === "edit" && deliveryStatusHistory.length > 0 ? (
              <>
                <Divider titlePlacement="left" plain>
                  Lịch sử giao hàng
                </Divider>
                <Timeline
                  className={styles.historyTimeline}
                  items={buildTimelineItems(
                    deliveryStatusHistory.slice(0, HISTORY_PREVIEW_LIMIT),
                    true,
                  )}
                />
                {deliveryStatusHistory.length > HISTORY_PREVIEW_LIMIT ? (
                  <Button
                    type="link"
                    className={styles.historyMoreBtn}
                    onClick={() => setHistoryDrawerOpen(true)}
                  >
                    Xem thêm (
                    {deliveryStatusHistory.length - HISTORY_PREVIEW_LIMIT})
                  </Button>
                ) : null}
              </>
            ) : null}
          </div>
        </Form>
      </div>

      <Drawer
        title="Toàn bộ lịch sử đơn hàng"
        placement="right"
        width={420}
        zIndex={1100}
        open={historyDrawerOpen}
        onClose={() => setHistoryDrawerOpen(false)}
      >
        {orderStatusHistory.length > 0 ? (
          <>
            <Divider titlePlacement="left" plain>
              Lịch sử trạng thái đơn
            </Divider>
            <Timeline
              className={styles.historyTimeline}
              items={buildTimelineItems(orderStatusHistory, false)}
            />
          </>
        ) : null}

        {deliveryStatusHistory.length > 0 ? (
          <>
            <Divider titlePlacement="left" plain>
              Lịch sử giao hàng
            </Divider>
            <Timeline
              className={styles.historyTimeline}
              items={buildTimelineItems(deliveryStatusHistory, true)}
            />
          </>
        ) : null}
      </Drawer>

      <CustomerOrdersModal
        open={customerOrdersModalOpen}
        customer={selectedCustomer}
        onCancel={() => setCustomerOrdersModalOpen(false)}
      />
    </Modal>
  );
}
