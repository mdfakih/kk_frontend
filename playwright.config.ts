import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

const API = 4100
const SITE = 3100
const LOCKED_SITE = 3101
const secret = 'end-to-end-tests-only-not-a-real-secret-value'

export const staff = { email: 'desk@example.test', password: 'end-to-end-password', name: 'Front desk' }
export const lockedSite = { url: `http://localhost:${LOCKED_SITE}`, passcode: 'loom-tests-only-2027' }

/** The API's repository, cloned next to this one. */
const found = ['../backend', '../kk_backend'].find((folder) => existsSync(folder))
if (!found) throw new Error('The browser tests need the API: clone kk_backend next to this folder and run npm install there.')
export const backend = found

const site = { BACKEND_URL: `http://localhost:${API}`, PROXY_SECRET: secret }

/** Needs a production build first: npm run build. Everything runs on its own ports and an in-memory database. */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : '50%',
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  expect: { timeout: 10_000 }, // many browsers share one small test server
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${SITE}`,
    // No film strip: recording the moving hero at 60 frames a second takes longer than the tests.
    trace: { mode: 'retain-on-failure', screenshots: false, snapshots: true, sources: true },
    screenshot: 'only-on-failure',
    // Chrome locally, Playwright's own Chromium in CI.
    channel: process.env.CI ? undefined : 'chrome',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'chrome', viewport: { width: 1440, height: 900 } } },
    { name: 'phone', testMatch: /(booking|pages)\.spec/, use: { ...devices['Pixel 7'], channel: process.env.CI ? undefined : 'chrome' } },
  ],
  webServer: [
    {
      command: 'npm start',
      cwd: backend,
      url: `http://localhost:${API}/api/v1/health`,
      env: { PORT: String(API), DATABASE_URL: '', LOCAL_DATABASE: 'memory', PROXY_SECRET: secret, STAFF_EMAIL: staff.email, STAFF_PASSWORD: staff.password, STAFF_NAME: staff.name, RATE_BOOKINGS_PER_HOUR: '500', RATE_BOOKINGS_PER_DAY: '500', RATE_MANAGE_PER_15_MIN: '500', RATE_FORMS_PER_HOUR: '500', RATE_LOGIN_PER_15_MIN: '100' },
    },
    { command: `npx next start -p ${SITE}`, url: `http://localhost:${SITE}/robots.txt`, env: { ...site, PREVIEW_PASSCODE: '' } },
    { command: `npx next start -p ${LOCKED_SITE}`, url: `http://localhost:${LOCKED_SITE}/robots.txt`, env: { ...site, PREVIEW_PASSCODE: lockedSite.passcode } },
  ],
})
