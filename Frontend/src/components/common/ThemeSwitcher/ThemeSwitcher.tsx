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
 * Global floating control for switching between the 3 app themes.
 * Rendered once at the app root (see App.tsx) so it stays pinned to the
 * right edge of the viewport, below the header, on every page — do not
 * re-render it inside individual pages/layouts. A gear icon toggles a
 * popover with the 3 color options.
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
    <Popover content={options} trigger="click" placement="left">
      <button
        type="button"
        aria-label="Chọn màu hệ thống"
        className="fixed top-[140px] right-[24px] z-[1000] flex items-center justify-center w-[34px] h-[34px] rounded-full bg-(--color-surface) border border-(--color-border) shadow-[0_8px_24px_rgba(0,0,0,0.14)] text-(--color-text) text-[16px] cursor-pointer transition-[transform,color] duration-150 ease-in-out hover:text-(--color-primary) hover:rotate-30 max-md:top-[120px] max-md:right-[12px] max-md:w-[30px] max-md:h-[30px] max-md:text-[14px]"
      >
        <SettingOutlined />
      </button>
    </Popover>
  )
}
