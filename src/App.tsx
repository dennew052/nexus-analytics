import { QueryProvider } from '@/app/providers/QueryProvider'
import { AppRouter } from '@/app/router/AppRouter'
import { ThemeProvider } from '@/features/theme/ThemeProvider'
import { ErrorBoundary, ToastContainer } from '@/shared/ui'

export function App() {
  return (
    <ErrorBoundary variant="page">
      <QueryProvider>
        <ThemeProvider>
          <AppRouter />
          <ToastContainer />
        </ThemeProvider>
      </QueryProvider>
    </ErrorBoundary>
  )
}

export default App
