import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AuthBootstrap } from './AuthBootstrap'
import { ThemeProvider } from './ThemeProvider'

/**
 * Single composition root for all app-wide providers.
 * Add new global providers here — never wrap individual pages/features
 * in their own copy of QueryClientProvider/ThemeProvider/Router.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <AuthBootstrap>{children}</AuthBootstrap>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
