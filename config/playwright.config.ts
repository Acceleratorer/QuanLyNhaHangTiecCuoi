// Kiểm thử đầu cuối: mở ứng dụng Electron đã build và thao tác như người dùng.
import 'dotenv/config'
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '../tests/e2e',
  globalSetup: '../tests/e2e/global-setup.ts',
  outputDir: '../test-results',
  workers: 1,
  timeout: 60_000,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: '../playwright-report' }],
    ['json', { outputFile: '../test-results/e2e.json' }]
  ]
})
