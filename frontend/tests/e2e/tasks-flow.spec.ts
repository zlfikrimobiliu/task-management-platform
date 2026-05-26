import { test, expect } from '@playwright/test'
import { openTasksDashboard } from './helpers'

test.describe.configure({ mode: 'serial' })

test.describe('Task management flow', () => {
  test.beforeEach(async ({ page, request }) => {
    await openTasksDashboard(page, request)
    await expect(page.locator('.task-card').first()).toBeVisible({ timeout: 15_000 })
  })

  test('displays task list from API', async ({ page }) => {
    await expect(page.locator('.task-card').first()).toBeVisible({ timeout: 10_000 })
  })

  test('can open create task form and submit', async ({ page }) => {
    const title = `E2E Task ${Date.now()}`
    await page.getByRole('button', { name: 'New task' }).click()
    await expect(page.getByRole('heading', { name: 'Create task' })).toBeVisible({
      timeout: 10_000,
    })
    await page.getByLabel('Title').fill(title)
    await page.getByRole('button', { name: 'Save task' }).click()

    await expect(page.getByText(title)).toBeVisible({ timeout: 10_000 })
  })

  test('can filter tasks by search', async ({ page }) => {
    await page.locator('#search').fill('Task 1')
    await page.getByRole('button', { name: 'Apply filters' }).click()
    await expect(page.locator('.task-card').first()).toBeVisible({ timeout: 10_000 })
  })
})
