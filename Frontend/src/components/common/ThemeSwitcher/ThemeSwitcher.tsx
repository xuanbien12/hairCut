import { SettingOutlined } from '@ant-design/icons'
import { Popover, Tooltip } from 'antd'
import { useAppTheme } from '@/app/providers/useAppTheme'
import { THEME_NAMES, type ThemeName } from '@/styles/theme.tokens'

const SWATCH_CLASS =
  'w-[20px] h-[20px] rounded-full border border-(--color-border) p-0 cursor-pointer transition-transform duration-150 ease-in-out hover:scale-110'
const SWATCH_ACTIVE_CLASS =
  'shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-primary)]'

const LABELS: Record<ThemeName, string> = {
  white: 'Trắng',
  pink: 'Hồng',
  black: 'Đen',
}

/** Swatch color per theme — fixed values so every option stays visually
 * identifiable regardless of which theme is currently active. */
const SWATCH_COLORS: Record<ThemeName, string> = {
  white: '#ffffff',
  pink: '#d6336c',
  black: '#121014',
}

/**
 * Control for switching between the 3 app themes — rendered inline inside
 * AppHeader (see AppHeader.tsx) so it sits with the rest of the header
 * controls on every authenticated page. A gear icon toggles a popover with
 * the 3 color options.
 */
export function ThemeSwitcher() {
  const { theme, setTheme } = useAppTheme()

  const options = (
    <div className="flex items-center gap-[10px]">
      {THEME_NAMES.map((name) => (
        <Tooltip key={name} title={LABELS[name]}>
          <button
            type="button"
            aria-label={LABELS[name]}
            aria-pressed={theme === name}
            className={`${SWATCH_CLASS} ${theme === name ? SWATCH_ACTIVE_CLASS : ''}`}
            style={{ backgroundColor: SWATCH_COLORS[name] }}
            onClick={() => setTheme(name)}
          />
        </Tooltip>
      ))}
    </div>
  )

  return (
    <Popover content={options} trigger="click" placement="bottomRight">
      <button
        type="button"
        aria-label="Chọn màu hệ thống"
        className="flex items-center justify-center w-[34px] h-[34px] rounded-full bg-(--color-surface) border border-(--color-border) text-(--color-text) text-[16px] cursor-pointer transition-[transform,color] duration-150 ease-in-out hover:text-(--color-primary) hover:rotate-30"
      >
        <SettingOutlined />
      </button>
    </Popover>
  )
}
