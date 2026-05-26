import { test, expect } from '@playwright/test'
import { loginAsAdminViaUI } from './helpers'

test.describe.configure({ mode: 'serial' })

test.describe('Authentication flow', () => {
  test('redirects guest to login', async ({ page, context }) => {
    await context.clearCookies()
    await page.goto('/tasks')
    await expect(page).toHaveURL(/\/login/)
  })

  test('user can login and reach tasks dashboard', async ({ page, context }) => {
    await context.clearCookies()
    await loginAsAdminViaUI(page)
    await expect(page.getByRole('heading', { name: 'Tasks' })).toBeVisible()
  })

})
