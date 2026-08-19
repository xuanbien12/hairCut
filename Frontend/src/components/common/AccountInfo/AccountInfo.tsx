import { CameraOutlined, UserOutlined } from '@ant-design/icons'
import { Avatar, Descriptions, Form, Input, message, Tag, Typography, Upload } from 'antd'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ChangePasswordModal } from '@/features/users/components/ChangePasswordModal'
import { useUpdateMyProfile } from '@/features/users/hooks/useUserMutations'
import { uploadImage } from '@/features/uploads/api'
import { useAuthStore } from '@/store/useAuthStore'
import { extractErrorMessage } from '@/utils'

const { Title } = Typography

const ROLE_LABEL: Record<string, string> = {
  admin: 'Quản trị viên',
  user: 'Khách hàng',
}

type AccountFormValues = {
  fullName: string
  email: string
}

/** Editable view of the logged-in user's own profile (fullName/email/avatar
 * — the fields self-update is allowed for, xem PATCH /users/me ở backend).
 * username/vai trò/trạng thái chỉ hiển thị, không tự sửa được. Shared by
 * the /account page and AccountInfoModal so the two surfaces can't drift
 * out of sync. */
export function AccountInfo() {
  const user = useAuthStore((state) => state.user)
  const updateProfile = useUpdateMyProfile()
  const [form] = Form.useForm<AccountFormValues>()
  // Ảnh mới chọn chỉ preview local (blob URL) — chỉ thật sự upload lên
  // backend lúc bấm "Lưu thay đổi", không upload ngay khi chọn ảnh.
  const [pendingAvatar, setPendingAvatar] = useState<{ file: File; previewUrl: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const [changePasswordOpen, setChangePasswordOpen] = useState(false)

  useEffect(() => {
    if (!user) return
    form.setFieldsValue({ fullName: user.fullName, email: user.email })
    setPendingAvatar((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl)
      return null
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, form])

  if (!user) return null

  function handleSelectAvatar(file: File) {
    setPendingAvatar((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl)
      return { file, previewUrl: URL.createObjectURL(file) }
    })
    return false as const
  }

  async function handleFinish(values: AccountFormValues) {
    let avatar = user.avatar
    if (pendingAvatar) {
      setSaving(true)
      try {
        const envelope = await uploadImage(pendingAvatar.file)
        avatar = envelope.data.url
      } catch (err) {
        message.error(extractErrorMessage(err, 'Tải ảnh lên thất bại. Vui lòng thử lại.'))
        setSaving(false)
        return
      } finally {
        setSaving(false)
      }
    }

    updateProfile.mutate(
      { ...values, avatar },
      {
        onSuccess: () => {
          message.success('Cập nhật thông tin thành công')
          if (pendingAvatar) {
            URL.revokeObjectURL(pendingAvatar.previewUrl)
            setPendingAvatar(null)
          }
        },
        onError: (err) => message.error(extractErrorMessage(err, 'Cập nhật thất bại. Vui lòng thử lại.')),
      },
    )
  }

  const displayAvatar = pendingAvatar?.previewUrl || user.avatar

  return (
    <div>
      <div className="flex items-center gap-[16px] mb-[20px]">
        <Upload accept="image/*" showUploadList={false} beforeUpload={handleSelectAvatar}>
          <div className="relative cursor-pointer group">
            <Avatar size={64} src={displayAvatar || undefined} icon={<UserOutlined />} />
            <div className="absolute inset-0 rounded-full flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-150 ease-in-out text-white text-[16px]">
              <CameraOutlined />
            </div>
          </div>
        </Upload>
        <div>
          <Title level={4} className="m-0! mb-[4px]! text-(--color-text)">
            {user.fullName}
          </Title>
          <Tag color={user.role === 'admin' ? 'gold' : 'default'}>{ROLE_LABEL[user.role] ?? user.role}</Tag>
        </div>
      </div>

      <Descriptions bordered column={1} className="mb-[20px]">
        <Descriptions.Item label="Tên đăng nhập">{user.username}</Descriptions.Item>
        <Descriptions.Item label="Trạng thái">
          <Tag color={user.isActive ? 'green' : 'red'}>{user.isActive ? 'Đang hoạt động' : 'Đã bị khóa'}</Tag>
        </Descriptions.Item>
      </Descriptions>

      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item
          label="Họ và tên"
          name="fullName"
          rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
        >
          <Input placeholder="Nguyễn Văn A" />
        </Form.Item>
        <Form.Item
          label="Email"
          name="email"
          rules={[{ required: true, type: 'email', message: 'Email không hợp lệ' }]}
        >
          <Input placeholder="you@example.com" />
        </Form.Item>

        <Button type="primary" htmlType="submit" loading={updateProfile.isPending || saving} block>
          Lưu thay đổi
        </Button>
      </Form>

      <Button block className="mt-3!" onClick={() => setChangePasswordOpen(true)}>
        Đổi mật khẩu
      </Button>

      <ChangePasswordModal open={changePasswordOpen} onCancel={() => setChangePasswordOpen(false)} />
    </div>
  )
}
