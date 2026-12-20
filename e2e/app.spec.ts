import { expect, test } from '@playwright/test'

test.describe('Nexus Analytics E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#/overview')

    await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  })

  test('navigates between all 5 pages', async ({ page }) => {
    // Analytics
    await page.getByRole('link', { name: /analytics/i }).click()
    await expect(page).toHaveURL(/#\/analytics/)
    await expect(page.getByRole('heading', { name: 'Analytics', exact: true })).toBeVisible()

    // Users
    await page.getByRole('link', { name: 'Users', exact: true }).click()
    await expect(page).toHaveURL(/#\/users/)
    await expect(page.getByRole('heading', { name: 'Users', exact: true })).toBeVisible()

    // Transactions
    await page.getByRole('link', { name: 'Transactions', exact: true }).click()
    await expect(page).toHaveURL(/#\/transactions/)
    await expect(page.getByRole('heading', { name: 'Transactions', exact: true })).toBeVisible()

    // Settings
    await page.getByRole('link', { name: 'Settings', exact: true }).click()
    await expect(page).toHaveURL(/#\/settings/)
    await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible()

    // Back to Overview
    await page.getByRole('link', { name: 'Overview', exact: true }).click()
    await expect(page).toHaveURL(/#\/overview/)
  })

  test('changes theme and language', async ({ page }) => {
    // Switch to Dark theme
    await page.getByRole('button', { name: /theme/i }).click()
    await page.getByRole('menuitem', { name: /dark/i }).click()

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    // Switch language to Russian
    await page.getByRole('button', { name: /language/i }).click()
    await page.getByRole('menuitem', { name: /русский/i }).click()

    await expect(page.getByRole('heading', { name: 'Обзор', exact: true })).toBeVisible()

    // Switch language back to English
    await page.getByRole('button', { name: /language|язык/i }).click()
    await page.getByRole('menuitem', { name: /english/i }).click()

    await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
  })

  test('searches, creates, and deletes a user', async ({ page }) => {
    await page.goto('/#/users')

    await expect(page.locator('tbody tr').first()).toBeVisible()

    // Create user
    await page.getByRole('button', { name: /add user/i }).click()

    const dialog = page.getByRole('dialog')

    await dialog.getByLabel(/full name/i).fill('Playwright Test User')
    await dialog.getByLabel(/email/i).fill('playwright.user@nexus.io')
    await dialog.getByLabel(/company/i).fill('PW Corp')

    await dialog.getByRole('button', { name: /create/i }).click()

    await expect(dialog).toBeHidden()

    // Search for created user
    await page.getByPlaceholder(/search by name/i).fill('Playwright Test User')

    const row = page.locator('tbody tr', {
      hasText: 'Playwright Test User',
    })

    await expect(row).toBeVisible()

    // Open user actions menu
    const actionButton = row.locator('button').last()

    await expect(actionButton).toBeVisible()
    await actionButton.click()

    // Wait for delete menu item
    const deleteMenuItem = page.getByRole('menuitem', {
      name: /delete/i,
    })

    await expect(deleteMenuItem).toBeVisible()
    await expect(deleteMenuItem).toBeEnabled()

    // Click delete
    await deleteMenuItem.click()

    // Confirm deletion
    const confirmDialog = page.getByRole('dialog')

    await expect(confirmDialog).toBeVisible()

    await confirmDialog.getByRole('button', { name: /^delete$/i }).click()

    // Verify user was removed from table
    await expect(
      page.locator('tbody tr', {
        hasText: 'Playwright Test User',
      }),
    ).toHaveCount(0)
  })

  test('filters transactions by status', async ({ page }) => {
    await page.goto('/#/transactions')

    await expect(page.locator('tbody tr').first()).toBeVisible()

    // Filter transactions by completed status
    const statusSelect = page.locator('select').first()

    await statusSelect.selectOption('completed')

    // Verify filtered results
    await expect(page.locator('tbody tr').first()).toBeVisible()

    const completedBadge = page
      .locator('tbody tr')
      .first()
      .getByText(/completed/i)

    await expect(completedBadge).toBeVisible()
  })
})
