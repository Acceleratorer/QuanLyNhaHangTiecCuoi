// Áp migration vào CSDL kiểm thử trước khi chạy nhóm integration.
import { execFileSync } from 'node:child_process'

export default function setup(): void {
  const url = process.env.TEST_DATABASE_URL
  if (!url) throw new Error('Thiếu TEST_DATABASE_URL, hãy xem .env.example')
  execFileSync(
    process.execPath,
    ['node_modules/prisma/build/index.js', 'migrate', 'deploy', '--config', 'prisma/prisma.config.ts'],
    {
      env: { ...process.env, DATABASE_URL: url },
      stdio: 'pipe'
    }
  )
}
