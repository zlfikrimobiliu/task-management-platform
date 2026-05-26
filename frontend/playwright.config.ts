import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000'
const apiURL = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:8000'

const startServers = process.env.PW_START_SERVERS === '1'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 60_000,
  reporter: [['list']],
  globalSetup: './tests/e2e/global-setup.ts',
  use: {
    baseURL,
    storageState: 'tests/e2e/.auth/admin.json',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  ...(startServers
    ? {
        webServer: [
          {
            command: 'php artisan serve --host=127.0.0.1 --port=8000',
            cwd: '../backend',
            url: `${apiURL}/up`,
            reuseExistingServer: true,
            timeout: 120_000,
            stdout: 'pipe',
            stderr: 'pipe',
          },
          {
            command: 'npm run dev',
            url: baseURL,
            reuseExistingServer: true,
            timeout: 180_000,
            stdout: 'pipe',
            stderr: 'pipe',
          },
        ],
      }
    : {}),
})
