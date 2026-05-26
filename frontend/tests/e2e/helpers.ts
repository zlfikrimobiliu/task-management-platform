import { expect, type APIRequestContext, type Page } from '@playwright/test'

const apiURL = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:8000'
const frontendURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000'

export async function refreshAdminSession(page: Page, request: APIRequestContext) {
  const response = await request.post(`${apiURL}/api/auth/login`, {
    data: { email: 'admin@example.com', password: 'password' },
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    timeout: 15_000,
  })

  expect(response.ok(), `Login API failed: ${response.status()}`).toBeTruthy()

  const body = (await response.json()) as { token: string }
  await page.context().addCookies([
    {
      name: 'auth_token',
      value: body.token,
      url: frontendURL,
      sameSite: 'Lax',
    },
  ])
}

export async function loginAsAdminViaUI(page: Page) {
  await page.goto('/login', { waitUntil: 'networkidle' })

  const email = page.getByLabel('Email')
  const password = page.getByLabel('Password')

  await email.fill('admin@example.com')
  await password.fill('password')
  await expect(email).toHaveValue('admin@example.com')

  await Promise.all([
    page.waitForResponse(
      (r) => r.url().includes('/auth/login') && r.ok(),
      { timeout: 30_000 },
    ),
    page.getByRole('button', { name: 'Login' }).click(),
  ])

  await expect(page).toHaveURL(/\/tasks/, { timeout: 15_000 })
}

export async function openTasksDashboard(page: Page, request: APIRequestContext) {
  await refreshAdminSession(page, request)
  await page.goto('/tasks', { waitUntil: 'domcontentloaded' })
  await expect(page).toHaveURL(/\/tasks/, { timeout: 15_000 })
  await expect(page.getByRole('heading', { name: 'Tasks' })).toBeVisible()
}
