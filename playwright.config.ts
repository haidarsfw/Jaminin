import { defineConfig } from '@playwright/test'

// Tiga ukuran layar yang wajib nyaman: HP, iPad, laptop. Semua data demo ada di browser, tanpa server.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:5173',
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
    // Kalau versi Chromium bawaan Playwright tidak ada (misalnya di container), arahkan ke Chromium lain lewat variabel ini.
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // Chrome dan Safari (mesin WebKit) di tiga ukuran yang sama. Firefox tidak diuji (keputusan Haidar, 5 Desember 2026).
  projects: [
    { name: 'hp', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: 'ipad', use: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true } },
    { name: 'laptop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'hp-safari', use: { browserName: 'webkit', launchOptions: {}, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: 'ipad-safari', use: { browserName: 'webkit', launchOptions: {}, viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true } },
    { name: 'laptop-safari', use: { browserName: 'webkit', launchOptions: {}, viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
