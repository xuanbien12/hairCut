import { AppProviders } from '@/app/providers/AppProviders'
import { AppRoutes } from '@/app/router'
import { ThemeSwitcher } from '@/components/common/ThemeSwitcher'

function App() {
  return (
    <AppProviders>
      <ThemeSwitcher />
      <AppRoutes />
    </AppProviders>
  )
}

export default App
