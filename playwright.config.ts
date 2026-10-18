import { defineConfig, devices } from '@playwright/test'

/** Web já no ar (scripts/e2e.sh sobe uma isolada); sem ela, o Playwright sobe o `pnpm dev`. */
const baseURL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:3000'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
    // E2E_GRAVAR=1 grava um vídeo de cada teste (scripts/e2e.sh copia para ~/Downloads).
    video: process.env.E2E_GRAVAR ? 'on' : 'off',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'mobile-chromium', use: { ...devices['Pixel 5'] } },
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'desktop-firefox', use: { ...devices['Desktop Firefox'] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'pnpm dev --host 127.0.0.1',
        env: { NUXT_DEVTOOLS: 'false' },
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})
