import '@/i18n'
import { handlers, resetMockDatabase } from '@/mocks/handlers'
import UsersPage from '@/pages/users/UsersPage'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { setupServer } from 'msw/node'
import { MemoryRouter } from 'react-router-dom'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

const server = setupServer(...handlers)

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => {
  server.resetHandlers()
})
afterAll(() => server.close())

function renderUsersPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <UsersPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('UsersPage integration', () => {
  beforeEach(() => {
    resetMockDatabase()
  })

  it('creates a new user and displays them in the list', async () => {
    const user = userEvent.setup()
    renderUsersPage()

    // Wait for initial table rows to load
    await waitFor(() => {
      expect(screen.getAllByRole('row').length).toBeGreaterThan(1)
    })

    // Open Add User modal
    await user.click(screen.getByRole('button', { name: /add user/i }))

    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText(/full name/i), 'Elena Rostova')
    await user.type(within(dialog).getByLabelText(/email/i), 'elena.rostova@nexus.io')
    await user.type(within(dialog).getByLabelText(/company/i), 'Nexus Corp')

    await user.click(within(dialog).getByRole('button', { name: /create/i }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    // Search for the newly created user
    const searchInput = screen.getByPlaceholderText(/search by name/i)
    await user.type(searchInput, 'Elena Rostova')

    await waitFor(() => {
      expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
      expect(screen.getByText('elena.rostova@nexus.io')).toBeInTheDocument()
    })
  })

  it('edits an existing user and updates the table', async () => {
    const user = userEvent.setup()
    renderUsersPage()

    await waitFor(() => {
      expect(screen.getAllByRole('row').length).toBeGreaterThan(1)
    })

    // Open action menu on first data row
    const rows = screen.getAllByRole('row')
    const firstDataRow = rows[1]!
    const actionButtons = within(firstDataRow).getAllByRole('button')
    await user.click(actionButtons[actionButtons.length - 1]!)

    const editMenuItem = await screen.findByRole('menuitem', { name: /edit/i })
    await user.click(editMenuItem)

    const dialog = await screen.findByRole('dialog')
    const nameInput = within(dialog).getByLabelText(/full name/i)
    await user.clear(nameInput)
    await user.type(nameInput, 'Updated Test User')

    await user.click(within(dialog).getByRole('button', { name: /save/i }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    await waitFor(() => {
      expect(screen.getByText('Updated Test User')).toBeInTheDocument()
    })
  })

  it('deletes a user and removes them from the list', async () => {
    const user = userEvent.setup()
    renderUsersPage()

    // Create a unique user first so we can verify exact removal
    await waitFor(() => {
      expect(screen.getAllByRole('row').length).toBeGreaterThan(1)
    })

    await user.click(screen.getByRole('button', { name: /add user/i }))
    const createDialog = await screen.findByRole('dialog')
    await user.type(within(createDialog).getByLabelText(/full name/i), 'Delete Me User')
    await user.type(within(createDialog).getByLabelText(/email/i), 'delete.me@nexus.io')
    await user.click(within(createDialog).getByRole('button', { name: /create/i }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText(/search by name/i)
    await user.type(searchInput, 'Delete Me User')

    await waitFor(() => {
      expect(screen.getByText('Delete Me User')).toBeInTheDocument()
    })

    // Open action menu for that user
    const targetRow = screen.getByText('Delete Me User').closest('tr')!
    const rowButtons = within(targetRow).getAllByRole('button')
    await user.click(rowButtons[rowButtons.length - 1]!)

    const deleteMenuItem = await screen.findByRole('menuitem', { name: /delete/i })
    await user.click(deleteMenuItem)

    const confirmDialog = await screen.findByRole('dialog')
    await user.click(within(confirmDialog).getByRole('button', { name: /^delete$/i }))

    await waitFor(() => {
      expect(screen.queryByText('Delete Me User')).not.toBeInTheDocument()
    })
  })
})
