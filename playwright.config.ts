import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3100'

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: process.env.CI ? 'npm run start -- --port 3100' : 'npm run dev -- --port 3100',
    url: baseURL,
    timeout: 120_000,
    reuseExistingServer: false,
  },
  use: {
    baseURL,
    trace: 'retain-on-failure',
    colorScheme: process.env.COLOR_SCHEME === 'dark' ? 'dark' : 'light',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
})
