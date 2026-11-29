import { expect, test } from '@playwright/test'

test.describe('Nexus Analytics E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#/overview')
    // Wait for MSW and initial dashboard data to render
    await expect(page.getByRole('heading', { name: /overview/i })).toBeVisible()
  })

  test('navigates between all 5 pages', async ({ page }) => {
    await page.getByRole('link', { name: /analytics/i }).click()
    await expect(page).toHaveURL(/#\/analytics/)
    await expect(page.getByRole('heading', { name: /analytics/i })).toBeVisible()

    await page.getByRole('link', { name: /users/i }).click()
    await expect(page).toHaveURL(/#\/users/)
    await expect(page.getByRole('heading', { name: /users/i })).toBeVisible()

    await page.getByRole('link', { name: /transactions/i }).click()
    await expect(page).toHaveURL(/#\/transactions/)
    await expect(page.getByRole('heading', { name: /transactions/i })).toBeVisible()

    await page.getByRole('link', { name: /settings/i }).click()
    await expect(page).toHaveURL(/#\/settings/)
    await expect(page.getByRole('heading', { name: /settings/i })).toBeVisible()

    await page.getByRole('link', { name: /overview/i }).click()
    await expect(page).toHaveURL(/#\/overview/)
  })

  test('changes theme and language', async ({ page }) => {
    // Switch to Dark theme via header button
    await page.getByRole('button', { name: /theme/i }).click()
    await page.getByRole('menuitem', { name: /dark/i }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    // Switch language to Russian
    await page.getByRole('button', { name: /language/i }).click()
    await page.getByRole('menuitem', { name: /русский/i }).click()
    await expect(page.getByRole('heading', { name: /обзор/i })).toBeVisible()

    // Switch back to English and Light
    await page.getByRole('button', { name: /language|язык/i }).click()
    await page.getByRole('menuitem', { name: /english/i }).click()
    await expect(page.getByRole('heading', { name: /overview/i })).toBeVisible()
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
    await expect(page.getByText('Playwright Test User')).toBeVisible()

    // Delete user
    const row = page.locator('tbody tr', { hasText: 'Playwright Test User' })
    await row.locator('button').last().click()
    await page.getByRole('menuitem', { name: /delete/i }).click()

    const confirmDialog = page.getByRole('dialog')
    await confirmDialog.getByRole('button', { name: /^delete$/i }).click()
    await expect(page.getByText('Playwright Test User')).toBeHidden()
  })

  test('filters transactions by status', async ({ page }) => {
    await page.goto('/#/transactions')
    await expect(page.locator('tbody tr').first()).toBeVisible()

    const statusSelect = page.locator('select').first()
    await statusSelect.selectOption('completed')

    await expect(page.locator('tbody tr').first()).toBeVisible()
    const badges = page.locator('tbody tr').first().getByText(/completed/i)
    await expect(badges).toBeVisible()
  })
})
