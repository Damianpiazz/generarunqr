import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright E2E config — GenerarUnQR web.
 *
 * Suite destinada a ejecución humana y de CI (ADR-009).
 * Reutiliza el dev server si ya está corriendo (local); si no, lo levanta.
 *
 * Ejecutar desde generarunqr-web/:
 *   npm run test:e2e         (todos los browsers)
 *   npm run test:e2e:smoke   (subconjunto @smoke)
 *   npm run test:e2e:ui      (modo interactivo)
 */
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Turbopack compila bajo demanda en dev; dar margen a la primera navegación.
  timeout: 45_000,
  expect: { timeout: 7_500 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL: BASE_URL,
    locale: 'es-ES',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev -- --hostname 127.0.0.1 --port 3000',
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } },
    },
  ],
})
