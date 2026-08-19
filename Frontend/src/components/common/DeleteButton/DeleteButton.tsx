import { DeleteOutlined } from "@ant-design/icons";
import { Popconfirm } from "antd";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/Button";

type DeleteButtonProps = {
  onConfirm: () => void;
  /** Popconfirm title. Default fits most "delete this row" cases. */
  title?: string;
  description?: string;
  /** Loading state on the Popconfirm's own confirm button (while the delete request is in flight). */
  confirmLoading?: boolean;
  disabled?: boolean;
  size?: ButtonProps["size"];
  children?: ReactNode;
};

/**
 * Shared "Xóa" row-action button — bundles the confirm popup so pages don't
 * each re-implement the same Popconfirm+Button pair. Solid orange (not the
 * semantic danger red) marks it as the eye-catching "careful action" trigger;
 * the actual destructive commit inside the popup still uses antd's danger
 * red, so the 2-step "orange trigger -> red confirm" reads as an escalation.
 */
export function DeleteButton({
  onConfirm,
  title = "Xóa mục này?",
  description = "Hành động này không thể hoàn tác.",
  confirmLoading,
  disabled,
  size = "small",
  children = "Xóa",
}: DeleteButtonProps) {
  return (
    <Popconfirm
      title={title}
      description={description}
      okText="Xóa"
      cancelText="Hủy"
      okButtonProps={{ danger: true, loading: confirmLoading }}
      disabled={disabled}
      onConfirm={onConfirm}
    >
      <Button
        size={size}
        color="orange"
        variant="solid"
        icon={<DeleteOutlined />}
        disabled={disabled}
      >
        {children}
      </Button>
    </Popconfirm>
  );
}
