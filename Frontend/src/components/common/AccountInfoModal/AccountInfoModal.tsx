import { Modal } from 'antd'
import { AccountInfo } from '@/components/common/AccountInfo'

type AccountInfoModalProps = {
  open: boolean
  onClose: () => void
}

/** Modal view of the logged-in user's account info, opened from the
 * DashboardShell avatar dropdown — no separate page needed. */
export function AccountInfoModal({ open, onClose }: AccountInfoModalProps) {
  return (
    <Modal open={open} onCancel={onClose} title="Thông tin tài khoản" footer={null}>
      <AccountInfo />
    </Modal>
  )
}
