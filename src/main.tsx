import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './i18n'
import { startMockWorker } from './mocks/browser'
import './styles/globals.css'

async function bootstrap() {
  try {
    await startMockWorker()
  } catch (err) {
    console.warn('MSW worker failed to start:', err)
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()
