// Dựng lại CSDL e2e với dữ liệu demo trước mỗi lần chạy.
import { execFileSync } from 'node:child_process'
import { seedBase, seedDemo } from '../../prisma/seed-data'
import { createDb } from '../../src/main/lib/db'

export default async function setup(): Promise<void> {
  const { E2E_DATABASE_URL: url, SEED_PASSWORD_RECEPTION, SEED_PASSWORD_CASHIER, SEED_PASSWORD_MANAGER } = process.env
  if (!url || !SEED_PASSWORD_RECEPTION || !SEED_PASSWORD_CASHIER || !SEED_PASSWORD_MANAGER)
    throw new Error('Thiếu E2E_DATABASE_URL hoặc mật khẩu khởi tạo, hãy xem .env.example')
  // Dữ liệu cũ bị xóa nên chỉ chạy trên CSDL có đuôi _e2e.
  if (!new URL(url).pathname.endsWith('_e2e')) throw new Error('E2E_DATABASE_URL phải trỏ tới CSDL có đuôi _e2e')
  execFileSync(
    process.execPath,
    ['node_modules/prisma/build/index.js', 'migrate', 'deploy', '--config', 'prisma/prisma.config.ts'],
    {
      env: { ...process.env, DATABASE_URL: url },
      stdio: 'pipe'
    }
  )
  const db = createDb(url)
  await db.$executeRawUnsafe(
    `TRUNCATE hall_types, halls, shifts, dishes, services, regulations, users, bookings, booking_dishes,
     booking_services, invoices, invoice_details, monthly_reports, monthly_report_details RESTART IDENTITY CASCADE`
  )
  await seedBase(db, {
    tiepnhan: SEED_PASSWORD_RECEPTION,
    thanhtoan: SEED_PASSWORD_CASHIER,
    quanly: SEED_PASSWORD_MANAGER
  })
  await seedDemo(db)
  await db.$disconnect()
}
