// Lệnh pnpm db:seed: nạp dữ liệu ban đầu vào CSDL ghi trong DATABASE_URL.
import 'dotenv/config'
import { createDb } from '../src/main/lib/db'
import { seedBase, seedDemo } from './seed-data'

async function main(): Promise<void> {
  const { DATABASE_URL, SEED_PASSWORD_RECEPTION, SEED_PASSWORD_CASHIER, SEED_PASSWORD_MANAGER, SEED_DEMO } = process.env
  if (!DATABASE_URL || !SEED_PASSWORD_RECEPTION || !SEED_PASSWORD_CASHIER || !SEED_PASSWORD_MANAGER)
    throw new Error('Thiếu DATABASE_URL hoặc mật khẩu khởi tạo riêng cho ba tài khoản')
  const db = createDb(DATABASE_URL)
  try {
    await seedBase(db, {
      tiepnhan: SEED_PASSWORD_RECEPTION,
      thanhtoan: SEED_PASSWORD_CASHIER,
      quanly: SEED_PASSWORD_MANAGER
    })
    if (SEED_DEMO === 'true') await seedDemo(db)
    console.info(`Đã nạp dữ liệu: ${await db.dish.count()} món ăn, ${await db.service.count()} dịch vụ`)
  } finally {
    await db.$disconnect()
  }
}

void main()
