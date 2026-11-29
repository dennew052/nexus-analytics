import { useSettingsStore } from '@/features/settings/model/settingsStore'
import { ThemeProvider } from '@/features/theme/ThemeProvider'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

function ThemeToggleProbe() {
  const { theme, setTheme } = useSettingsStore()
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <button onClick={() => setTheme('dark')}>Set Dark</button>
      <button onClick={() => setTheme('light')}>Set Light</button>
    </div>
  )
}

describe('ThemeProvider & theme switching', () => {
  beforeEach(() => {
    act(() => {
      useSettingsStore.getState().resetSettings()
    })
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.classList.remove('dark')
  })

  it('updates data-theme attribute and dark class when theme changes', async () => {
    const user = userEvent.setup()

    render(
      <ThemeProvider>
        <ThemeToggleProbe />
      </ThemeProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Set Dark' }))
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Set Light' }))
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })
})
