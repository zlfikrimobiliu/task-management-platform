import { chromium, request as playwrightRequest } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const AUTH_DIR = path.join(process.cwd(), 'tests/e2e/.auth')
const AUTH_FILE = path.join(AUTH_DIR, 'admin.json')

const BACKEND_URL = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:8000'
const FRONTEND_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000'

async function checkUrl(label: string, url: string): Promise<void> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)

  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    console.log(`✓ ${label} ready: ${url}`)
  } catch (error) {
    const isAbort = error instanceof Error && error.name === 'AbortError'
    const hint = isAbort
      ? `Port may be in use but ${label} is not responding (stuck php artisan serve). Stop it and start again.`
      : `${label} is not running. Start it in a separate terminal.`

    console.error(`
❌ Cannot reach ${label} at ${url}
${hint}

  Terminal 1 — Backend:
    cd backend
    php artisan serve --host=127.0.0.1 --port=8000

  Terminal 2 — Frontend:
    cd frontend
    npm run dev

Then run: npm run test:e2e
`)
    throw new Error(`${label} not reachable`)
  } finally {
    clearTimeout(timeout)
  }
}

async function createAuthStorageState(): Promise<void> {
  const api = await playwrightRequest.newContext()
  const response = await api.post(`${BACKEND_URL}/api/auth/login`, {
    data: { email: 'admin@example.com', password: 'password' },
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    timeout: 15_000,
  })

  if (!response.ok()) {
    await api.dispose()
    throw new Error(`Auth setup login failed: HTTP ${response.status()}`)
  }

  const body = (await response.json()) as { token: string }
  if (!body.token) {
    throw new Error('Auth setup login returned no token')
  }
  await api.dispose()

  fs.mkdirSync(AUTH_DIR, { recursive: true })

  const browser = await chromium.launch()
  const context = await browser.newContext({ baseURL: FRONTEND_URL })
  await context.addCookies([
    {
      name: 'auth_token',
      value: body.token,
      url: FRONTEND_URL,
      sameSite: 'Lax',
    },
  ])
  await context.storageState({ path: AUTH_FILE })
  await browser.close()

  console.log(`✓ Auth storage saved for E2E tests`)
}

export default async function globalSetup() {
  console.log('\nChecking servers before E2E tests...\n')
  await checkUrl('Backend', `${BACKEND_URL}/up`)
  await checkUrl('Frontend', FRONTEND_URL)
  await createAuthStorageState()
  console.log('\nStarting Playwright tests...\n')
}
