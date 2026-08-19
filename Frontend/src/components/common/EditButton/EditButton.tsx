import { EditOutlined } from "@ant-design/icons";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/Button";

type EditButtonProps = {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  size?: ButtonProps["size"];
  children?: ReactNode;
};

/**
 * Shared "Sửa" row-action button — outlined + edit icon, used across every
 * management table (Orders, Customers, AdminUsers, SalaryConfig...) so the
 * look stays identical everywhere instead of each page re-styling its own.
 */
export function EditButton({
  onClick,
  disabled,
  loading,
  size = "small",
  children = "Sửa",
}: EditButtonProps) {
  return (
    <Button
      size={size}
      color="default"
      variant="outlined"
      icon={<EditOutlined />}
      disabled={disabled}
      loading={loading}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
