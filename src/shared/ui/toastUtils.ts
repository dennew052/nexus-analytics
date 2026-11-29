export type ToastVariant = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  variant: ToastVariant
  title: string
  description?: string
  duration?: number
}

// Global toast state (simple pub/sub without Zustand)
const listeners: Set<(toasts: Toast[]) => void> = new Set()
let toasts: Toast[] = []

function notify(nextToasts: Toast[]) {
  listeners.forEach((fn) => fn(nextToasts))
}

export function subscribeToasts(fn: (toasts: Toast[]) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export const toast = {
  success(title: string, description?: string, duration = 4000) {
    const id = `toast-${Date.now()}-${Math.random()}`
    toasts = [...toasts, { id, variant: 'success', title, description, duration }]
    notify(toasts)
    setTimeout(() => toast.dismiss(id), duration)
  },
  error(title: string, description?: string, duration = 6000) {
    const id = `toast-${Date.now()}-${Math.random()}`
    toasts = [...toasts, { id, variant: 'error', title, description, duration }]
    notify(toasts)
    setTimeout(() => toast.dismiss(id), duration)
  },
  warning(title: string, description?: string, duration = 5000) {
    const id = `toast-${Date.now()}-${Math.random()}`
    toasts = [...toasts, { id, variant: 'warning', title, description, duration }]
    notify(toasts)
    setTimeout(() => toast.dismiss(id), duration)
  },
  info(title: string, description?: string, duration = 4000) {
    const id = `toast-${Date.now()}-${Math.random()}`
    toasts = [...toasts, { id, variant: 'info', title, description, duration }]
    notify(toasts)
    setTimeout(() => toast.dismiss(id), duration)
  },
  dismiss(id: string) {
    toasts = toasts.filter((t) => t.id !== id)
    notify(toasts)
  },
}
