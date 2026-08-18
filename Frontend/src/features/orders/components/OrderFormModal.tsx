import { PlusOutlined } from '@ant-design/icons'
import {
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Tag,
  Timeline,
  Typography,
  Upload,
} from 'antd'
import type { UploadFile, UploadProps } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { useMemo, useState } from 'react'
import { useCustomers } from '@/features/customers/hooks/useCustomers'
import { uploadImage } from '@/features/uploads/api'
import { useDebouncedValue } from '@/hooks'
import { formatVND } from '@/utils'
import {
  DELIVERY_STATUS_COLORS,
  DELIVERY_STATUS_OPTIONS,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_OPTIONS,
} from '../constants'
import type { CreateOrderPayload, Order, UpdateOrderPayload } from '../types'
import styles from './OrderFormModal.module.css'

const { TextArea } = Input
const { Text } = Typography

export type OrderFormValues = {
  orderId?: string
  customer: { name: string; phone?: string; note?: string }
  source?: string
  discount?: number
  shipping?: number
  /** Số tiền khách trả, tính bằng USD. */
  totalUSD: number
  /** Tỉ giá riêng cho đơn này — mỗi khu vực bán có thể khác nhau. */
  exchangeRate: number
  commissionPercent?: number
  paidAmount?: number
  deliveryDate?: Dayjs | null
  notes?: string
}

type SelectedCustomer = { id: string; name: string; phone?: string }

type OrderFormModalProps = {
  open: boolean
  mode: 'create' | 'edit'
  initialOrder?: Order | null
  loading?: boolean
  onCancel: () => void
  onSubmit: (payload: CreateOrderPayload | UpdateOrderPayload) => void
}

const moneyFormatter = (value: number | string | undefined) =>
  `${value ?? ''}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
const moneyParser = (value: string | undefined) => Number((value ?? '0').replace(/,/g, ''))

function timelineDotColor(tagColor: string) {
  return tagColor === 'default' ? 'gray' : tagColor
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
  const [form] = Form.useForm<OrderFormValues>()
  const watchedTotalUSD = Form.useWatch('totalUSD', form)
  const watchedExchangeRate = Form.useWatch('exchangeRate', form)
  const watchedCommissionPercent = Form.useWatch('commissionPercent', form)
  const watchedPaidAmount = Form.useWatch('paidAmount', form)
  const totalVNDPreview = (watchedTotalUSD ?? 0) * (watchedExchangeRate ?? 0)
  const commissionPreview = (totalVNDPreview * (watchedCommissionPercent ?? 0)) / 100
  const balancePreview = totalVNDPreview - (watchedPaidAmount ?? 0)

  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<SelectedCustomer | null>(null)
  const [customerSearch, setCustomerSearch] = useState('')
  const debouncedSearch = useDebouncedValue(customerSearch, 300)
  const { data: customerResult, isFetching: isSearchingCustomers } = useCustomers({
    search: debouncedSearch || undefined,
    limit: 10,
  })
  const customerOptions = useMemo(
    () =>
      (customerResult?.items ?? []).map((c) => ({
        label: c.phone ? `${c.name} · ${c.phone}` : c.name,
        value: c.id,
      })),
    [customerResult],
  )

  // "Adjust state during render" (react.dev/learn/you-might-not-need-an-effect)
  // instead of an effect: re-sync form + selectedCustomer exactly once per
  // open transition, avoiding the cascading-render setState-in-effect lint.
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      if (initialOrder) {
        form.setFieldsValue({
          orderId: initialOrder.orderId,
          customer: {
            name: initialOrder.customer.name,
            phone: initialOrder.customer.phone,
            note: initialOrder.customer.note,
          },
          source: initialOrder.source,
          discount: initialOrder.summary.discount,
          shipping: initialOrder.summary.shipping,
          totalUSD: initialOrder.summary.totalUSD,
          exchangeRate: initialOrder.summary.exchangeRate,
          commissionPercent: initialOrder.commissionPercent,
          deliveryDate: initialOrder.deliveryDate ? dayjs(initialOrder.deliveryDate) : null,
          notes: initialOrder.notes,
        })
        setSelectedCustomer({
          id: initialOrder.customer.customerId ?? '',
          name: initialOrder.customer.name,
          phone: initialOrder.customer.phone,
        })
        setImageUrls(initialOrder.images ?? [])
      } else {
        form.resetFields()
        setSelectedCustomer(null)
        setImageUrls([])
      }
      setCustomerSearch('')
    }
  }

  const imageFileList: UploadFile[] = imageUrls.map((url) => ({
    uid: url,
    name: url.split('/').pop() ?? 'image',
    status: 'done',
    url,
  }))

  const customUploadRequest: UploadProps['customRequest'] = async (options) => {
    const { file, onSuccess, onError } = options
    try {
      const envelope = await uploadImage(file as File)
      setImageUrls((prev) => [...prev, envelope.data.url])
      onSuccess?.(envelope)
    } catch (err) {
      message.error('Tải ảnh lên thất bại. Vui lòng thử lại.')
      onError?.(err as Error)
    }
  }

  function handleRemoveImage(file: UploadFile) {
    setImageUrls((prev) => prev.filter((url) => url !== file.uid))
  }

  function handlePickCustomer(customerId: string) {
    const picked = customerResult?.items.find((c) => c.id === customerId)
    if (!picked) return
    setSelectedCustomer({ id: picked.id, name: picked.name, phone: picked.phone })
    form.setFieldsValue({ customer: { ...form.getFieldValue('customer'), name: picked.name, phone: picked.phone } })
  }

  function handleClearCustomer() {
    setSelectedCustomer(null)
  }

  function handleFinish(values: OrderFormValues) {
    const summary = {
      discount: values.discount ?? 0,
      shipping: values.shipping ?? 0,
      totalUSD: values.totalUSD,
      exchangeRate: values.exchangeRate,
    }
    const deliveryDate = values.deliveryDate ? values.deliveryDate.toISOString() : undefined
    const customer = {
      ...values.customer,
      customerId: selectedCustomer?.id || undefined,
    }

    if (mode === 'create') {
      const payload: CreateOrderPayload = {
        orderId: values.orderId || undefined,
        customer,
        source: values.source,
        summary,
        commissionPercent: values.commissionPercent ?? 0,
        paidAmount: values.paidAmount ?? 0,
        deliveryDate,
        notes: values.notes,
        images: imageUrls,
      }
      onSubmit(payload)
    } else {
      const payload: UpdateOrderPayload = {
        customer,
        source: values.source,
        summary,
        commissionPercent: values.commissionPercent ?? 0,
        deliveryDate,
        notes: values.notes,
        images: imageUrls,
      }
      onSubmit(payload)
    }
  }

  const sortedHistory = useMemo(() => {
    if (!initialOrder?.statusHistory?.length) return []
    return [...initialOrder.statusHistory].sort(
      (a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
    )
  }, [initialOrder])

  return (
    <Modal
      open={open}
      title={mode === 'create' ? 'Tạo đơn hàng' : `Sửa đơn hàng: ${initialOrder?.orderId}`}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText={mode === 'create' ? 'Tạo đơn' : 'Lưu thay đổi'}
      cancelText="Hủy"
      destroyOnHidden
      width={1000}
      styles={{ body: { maxHeight: '72vh', overflowY: 'auto', overflowX: 'hidden', paddingRight: 4 } }}
    >
      {mode === 'edit' && sortedHistory.length > 0 ? (
        <>
          <Divider titlePlacement="left" plain>
            Lịch sử trạng thái
          </Divider>
          <Timeline
            className={styles.historyTimeline}
            items={sortedHistory.map((entry) => {
              const isDelivery = entry.field === 'deliveryStatus'
              const options = isDelivery ? DELIVERY_STATUS_OPTIONS : ORDER_STATUS_OPTIONS
              const colors = isDelivery ? DELIVERY_STATUS_COLORS : ORDER_STATUS_COLORS
              const label = options.find((o) => o.value === entry.value)?.label ?? entry.value
              return {
                color: timelineDotColor(colors[entry.value as keyof typeof colors]),
                children: (
                  <div>
                    <div>
                      <strong>{isDelivery ? 'Giao hàng' : 'Trạng thái đơn'}:</strong> {label}
                    </div>
                    <Text type="secondary" className={styles.historyMeta}>
                      {new Date(entry.changedAt).toLocaleString('vi-VN')}
                      {entry.changedBy?.name ? ` · ${entry.changedBy.name}` : ''}
                    </Text>
                  </div>
                ),
              }
            })}
          />
        </>
      ) : null}

      <Form form={form} layout="vertical" onFinish={handleFinish} className={styles.form}>
        <Divider titlePlacement="left" plain>
          Khách hàng
        </Divider>

        {selectedCustomer ? (
          <Tag color="blue" closable onClose={handleClearCustomer} className={styles.selectedCustomerTag}>
            Khách có sẵn: {selectedCustomer.name}
            {selectedCustomer.phone ? ` · ${selectedCustomer.phone}` : ''}
          </Tag>
        ) : (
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
              notFoundContent={isSearchingCustomers ? 'Đang tìm...' : 'Không tìm thấy khách hàng'}
            />
          </Form.Item>
        )}

        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              label="Tên khách hàng"
              name={['customer', 'name']}
              rules={[{ required: true, message: 'Vui lòng nhập tên khách hàng' }]}
            >
              <Input placeholder="Nguyễn Văn A" disabled={!!selectedCustomer} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Số điện thoại" name={['customer', 'phone']}>
              <Input placeholder="09xxxxxxxx" disabled={!!selectedCustomer} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={12}>
          {mode === 'create' ? (
            <Col span={12}>
              <Form.Item
                label="Mã đơn"
                name="orderId"
                tooltip="Bỏ trống để hệ thống tự sinh dạng ORD-0001"
              >
                <Input placeholder="Tự sinh nếu để trống" />
              </Form.Item>
            </Col>
          ) : null}
          <Col span={mode === 'create' ? 12 : 24}>
            <Form.Item label="Nguồn khách" name="source">
              <Input placeholder="Facebook, Zalo, giới thiệu..." />
            </Form.Item>
          </Col>
        </Row>

        <Divider titlePlacement="left" plain>
          Tổng tiền &amp; thanh toán
        </Divider>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              label="Số tiền (USD)"
              name="totalUSD"
              tooltip="Số tiền khách phải trả, tính bằng USD."
              rules={[{ required: true, message: 'Vui lòng nhập số tiền (USD)' }]}
            >
              <InputNumber min={0} step={0.01} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Tỉ giá (VNĐ/USD)"
              name="exchangeRate"
              tooltip="Mỗi khu vực bán có tỉ giá riêng. Tổng tiền VNĐ = Số tiền (USD) × Tỉ giá — dùng để tính công nợ và lương."
              rules={[{ required: true, message: 'Vui lòng nhập tỉ giá' }]}
              extra={
                <Text type="secondary" className={styles.hint}>
                  Tổng tiền VNĐ ≈ {formatVND(totalVNDPreview)}
                </Text>
              }
            >
              <InputNumber min={0} style={{ width: '100%' }} formatter={moneyFormatter} parser={moneyParser} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Chiết khấu (VNĐ)" name="discount">
              <InputNumber min={0} style={{ width: '100%' }} formatter={moneyFormatter} parser={moneyParser} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Phí vận chuyển (VNĐ)" name="shipping">
              <InputNumber min={0} style={{ width: '100%' }} formatter={moneyFormatter} parser={moneyParser} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="% Hoa hồng nhân viên"
              name="commissionPercent"
              tooltip="Mỗi đơn có thể có % hoa hồng khác nhau. Tiền hoa hồng = Tổng tiền (VNĐ) × % này, dùng làm dữ liệu tính lương sau này."
              rules={[{ required: true, message: 'Vui lòng nhập % hoa hồng' }]}
              extra={
                <Text type="secondary" className={styles.hint}>
                  ≈ {formatVND(commissionPreview)}
                </Text>
              }
            >
              <InputNumber min={0} max={100} style={{ width: '100%' }} suffix="%" placeholder="0" />
            </Form.Item>
          </Col>
          {mode === 'create' ? (
            <Col span={12}>
              <Form.Item
                label="Đã thanh toán (VNĐ)"
                name="paidAmount"
                rules={[{ required: true, message: 'Vui lòng nhập số tiền đã thanh toán' }]}
                extra={
                  <Text type={balancePreview > 0 ? 'danger' : 'secondary'} className={styles.hint}>
                    Công nợ dự kiến: {formatVND(balancePreview)}
                  </Text>
                }
              >
                <InputNumber min={0} style={{ width: '100%' }} formatter={moneyFormatter} parser={moneyParser} />
              </Form.Item>
            </Col>
          ) : null}
        </Row>

        <Divider titlePlacement="left" plain>
          Giao hàng
        </Divider>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item label="Ngày giao dự kiến" name="deliveryDate">
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" placeholder="Chọn ngày giao" />
            </Form.Item>
          </Col>
        </Row>

        <Divider titlePlacement="left" plain>
          Hình ảnh
        </Divider>
        <Form.Item>
          <Upload
            listType="picture-card"
            accept="image/*"
            multiple
            fileList={imageFileList}
            customRequest={customUploadRequest}
            onRemove={handleRemoveImage}
          >
            {imageUrls.length >= 8 ? null : (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>Tải ảnh</div>
              </div>
            )}
          </Upload>
        </Form.Item>

        <Divider titlePlacement="left" plain>
          Ghi chú
        </Divider>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item label="Ghi chú của khách" name={['customer', 'note']}>
              <TextArea rows={2} placeholder="Giao buổi chiều, cần kiểm tra hàng..." />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Ghi chú đơn hàng" name="notes">
              <TextArea rows={2} placeholder="Khách VIP..." />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}
