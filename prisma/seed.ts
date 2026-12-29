// Lệnh pnpm db:seed: nạp dữ liệu ban đầu vào CSDL ghi trong DATABASE_URL.
import 'dotenv/config'
import { createDb } from '../src/main/lib/db'
import { seedBase, seedDemo } from './seed-data'

async function main(): Promise<void> {
  const { DATABASE_URL, SEED_PASSWORD, SEED_DEMO } = process.env
  if (!DATABASE_URL || !SEED_PASSWORD) throw new Error('Thiếu DATABASE_URL hoặc SEED_PASSWORD')
  const db = createDb(DATABASE_URL)
  try {
    await seedBase(db, SEED_PASSWORD)
    if (SEED_DEMO === 'true') await seedDemo(db)
    console.info(`Đã nạp dữ liệu: ${await db.dish.count()} món ăn, ${await db.service.count()} dịch vụ`)
  } finally {
    await db.$disconnect()
  }
}

void main()
