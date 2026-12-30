// Hai nhóm: unit không cần CSDL; integration dùng PostgreSQL thật tại TEST_DATABASE_URL.
import 'dotenv/config'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['tests/unit/**/*.test.ts'] } },
      {
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.test.ts'],
          globalSetup: 'tests/integration/global-setup.ts',
          fileParallelism: false,
          testTimeout: 20_000
        }
      }
    ],
    coverage: {
      include: ['src/shared/**', 'src/main/**'],
      exclude: ['src/main/generated/**', 'src/main/index.ts', 'src/main/lib/connection.ts', 'src/shared/api.ts']
    }
  }
})
