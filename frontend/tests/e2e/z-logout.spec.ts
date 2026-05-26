import { test, expect } from '@playwright/test'
import { loginAsAdminViaUI } from './helpers'

test.use({ storageState: { cookies: [], origins: [] } })

test('user can logout and return to login', async ({ page, context }) => {
  await context.clearCookies()
  await loginAsAdminViaUI(page)

  await Promise.all([
    page.waitForURL(/\/login/, { timeout: 15_000, waitUntil: 'load' }),
    page.getByRole('button', { name: 'Logout' }).click(),
  ])
  await expect(page.getByLabel('Email')).toBeVisible()
})
