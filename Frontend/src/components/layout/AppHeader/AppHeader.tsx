import { LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { Avatar, Dropdown, Layout } from "antd";
import { useState } from "react";
import { Link } from "react-router-dom";
import { AccountInfoModal } from "@/components/common/AccountInfoModal";
import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useAuthStore } from "@/store/useAuthStore";

const { Header } = Layout;

type AppHeaderProps = {
  /** Tiêu đề trang hiện tại, hiển thị bên trái. Bỏ qua nếu truyền `brand`. */
  pageTitle?: string;
  /** Logo/brand bên trái — dùng cho layout không có sidebar riêng hiển thị brand (VD MainLayout). */
  brand?: { to: string; label: string };
};

/**
 * Header dùng chung cho mọi layout có xác thực (DashboardShell: admin/staff
 * có sidebar riêng hiển thị brand; MainLayout: không sidebar, tự hiện
 * brand). Tự hiện avatar + dropdown tài khoản khi đã đăng nhập, hoặc link
 * "Đăng nhập" khi chưa — nên dùng được ở cả layout công khai lẫn riêng tư.
 */
export function AppHeader({ pageTitle, brand }: AppHeaderProps) {
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  return (
    <>
      <Header
        className="sticky top-0 z-10 flex items-center justify-between gap-[16px] h-[72px] px-[32px] max-md:px-[16px]"
        style={{ background: "var(--color-bg)", color: "var(--color-text)" }}
      >
        {brand ? (
          <Link
            to={brand.to}
            className="font-bold text-[19px] tracking-tight"
            style={{ color: "var(--color-text)" }}
          >
            {brand.label}
          </Link>
        ) : (
          <span
            className="font-bold text-[19px] tracking-tight"
            style={{ color: "var(--color-text)" }}
          >
            {pageTitle}
          </span>
        )}

        <div className="flex items-center gap-[16px]">
          <ThemeSwitcher />

          {user ? (
            <Dropdown
              trigger={["click"]}
              placement="bottomRight"
              menu={{
                items: [
                  {
                    key: "account",
                    icon: <UserOutlined />,
                    label: "Cập nhật thông tin",
                    onClick: () => setAccountModalOpen(true),
                  },
                  { type: "divider" },
                  {
                    key: "logout",
                    icon: <LogoutOutlined />,
                    label: "Đăng xuất",
                    danger: true,
                    onClick: logout,
                  },
                ],
              }}
            >
              <button
                type="button"
                className="flex items-center gap-[10px] py-[4px] pr-[10px] pl-[4px]  cursor-pointer"
              >
                <Avatar
                  size={32}
                  src={user.avatar || undefined}
                  icon={<UserOutlined />}
                />
                <span
                  style={{ color: "var(--color-text)" }}
                  className="font-medium"
                >
                  {user.fullName}
                </span>
              </button>
            </Dropdown>
          ) : (
            <Link
              to="/login"
              className="font-medium transition-colors duration-150 ease-in-out"
              style={{ color: "var(--color-text)" }}
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </Header>

      <AccountInfoModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
      />
    </>
  );
}
