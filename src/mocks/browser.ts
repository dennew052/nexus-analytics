import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

export async function startMockWorker() {
  if (typeof window === 'undefined') return
  const baseUrl = import.meta.env.BASE_URL || './'
  const swUrl = baseUrl.endsWith('/') ? `${baseUrl}mockServiceWorker.js` : `${baseUrl}/mockServiceWorker.js`

  await worker.start({
    serviceWorker: {
      url: swUrl,
    },
    onUnhandledRequest: 'bypass',
  })
}
