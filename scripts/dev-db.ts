// Chạy PostgreSQL 17 nhúng cho máy phát triển không có Docker. Dữ liệu nằm trong .pgdata/, dừng bằng Ctrl+C.
// Tạo sẵn ba CSDL: phát triển, kiểm thử tích hợp và kiểm thử đầu cuối.
import 'dotenv/config'
import EmbeddedPostgres from 'embedded-postgres'
import { existsSync } from 'node:fs'

/** Đọc biến bắt buộc trong .env. */
function env(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Thiếu ${name}, hãy sao chép .env.example thành .env`)
  return value
}

const dataDir = '.pgdata'
const port = Number(env('POSTGRES_PORT'))
const mainDb = env('POSTGRES_DB')
const postgres = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: env('POSTGRES_USER'),
  password: env('POSTGRES_PASSWORD'),
  port,
  persistent: true,
  // Bộ so chữ C.UTF-8 có sẵn trong PostgreSQL 17, tìm kiếm không phân biệt hoa thường đúng với tiếng Việt.
  initdbFlags: ['--encoding=UTF8', '--locale=C', '--locale-provider=builtin', '--builtin-locale=C.UTF-8']
})

async function main(): Promise<void> {
  if (!existsSync(`${dataDir}/PG_VERSION`)) await postgres.initialise()
  await postgres.start()

  const client = postgres.getPgClient()
  await client.connect()
  const existing = new Set((await client.query('SELECT datname FROM pg_database')).rows.map((row) => row.datname))
  await client.end()
  for (const name of [mainDb, `${mainDb}_test`, `${mainDb}_e2e`])
    if (!existing.has(name)) await postgres.createDatabase(name)

  console.info(`PostgreSQL sẵn sàng tại 127.0.0.1:${port}`)
}

void main()
