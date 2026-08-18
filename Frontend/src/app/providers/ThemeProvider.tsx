import { ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { antdThemes, DEFAULT_THEME, THEME_NAMES, type ThemeName } from '@/styles/theme.tokens'
import { ThemeContext } from './ThemeContext'

const STORAGE_KEY = 'bantoc:theme'

function readStoredTheme(): ThemeName {
  const stored = localStorage.getItem(STORAGE_KEY)
  return (THEME_NAMES as readonly string[]).includes(stored ?? '')
    ? (stored as ThemeName)
    : DEFAULT_THEME
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeName>(readStoredTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const value = useMemo(() => ({ theme, setTheme }), [theme])

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider theme={antdThemes[theme]} locale={viVN}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  )
}
