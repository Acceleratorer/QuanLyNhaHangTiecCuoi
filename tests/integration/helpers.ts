// Tiện ích kiểm thử tích hợp: CSDL sạch cho từng file và lời gọi đi qua đúng cửa dispatch như ứng dụng thật.
import { randomBytes } from 'node:crypto'
import { seedBase } from '../../prisma/seed-data'
import { createDispatcher } from '../../src/main/dispatch'
import { createDb } from '../../src/main/lib/db'
import type { Session } from '../../src/main/lib/route'
import type { Channel, Input, Output, Result } from '../../src/shared/api'

const url = process.env.TEST_DATABASE_URL!
// Các test xóa toàn bộ dữ liệu, nên chỉ chạy trên CSDL có tên kết thúc bằng _test.
if (!new URL(url).pathname.endsWith('_test')) throw new Error('TEST_DATABASE_URL phải trỏ tới CSDL có đuôi _test')

export const db = createDb(url)
export const TODAY = '2026-12-10'
/** Mật khẩu ngẫu nhiên cho mỗi lần chạy, không cần lưu trong mã nguồn. */
export const PASSWORD = randomBytes(12).toString('hex')
export const PASSWORDS = { tiepnhan: PASSWORD, thanhtoan: `${PASSWORD}-cashier`, quanly: `${PASSWORD}-manager` }

/** Xóa sạch rồi nạp lại dữ liệu gốc. */
export async function reset(): Promise<void> {
  await db.$executeRawUnsafe(
    `TRUNCATE hall_types, halls, shifts, dishes, services, regulations, users, bookings, booking_dishes,
     booking_services, invoices, invoice_details, monthly_reports, monthly_report_details RESTART IDENTITY CASCADE`
  )
  await seedBase(db, PASSWORDS)
}

export type Username = 'tiepnhan' | 'thanhtoan' | 'quanly'

/** Một máy trạm: có phiên riêng, ngày hệ thống cố định và nhật ký lỗi để kiểm tra. */
export function workstation(today = TODAY, database = db) {
  const session: Session = { user: null }
  const errors: unknown[] = []
  const send = createDispatcher(
    database,
    session,
    (_channel, error) => errors.push(error),
    () => today
  )
  const call = <C extends Channel>(channel: C, input: Input<C>) => send(channel, input) as Promise<Result<Output<C>>>
  return {
    session,
    errors,
    /** Gửi dữ liệu bất kỳ, dùng cho trường hợp sai kiểu hoặc sai kênh. */
    send,
    call,
    /** Gọi và đòi hỏi thành công. */
    ok: async <C extends Channel>(channel: C, input: Input<C>): Promise<Output<C>> => {
      const result = await call(channel, input)
      if (!result.ok) throw new Error(`${channel}: ${result.error}`)
      return result.data
    }
  }
}

export async function loggedIn(username: Username, today = TODAY, database = db) {
  const station = workstation(today, database)
  await station.ok('auth:login', { username, password: PASSWORDS[username] })
  return station
}

type BookingChanges = Partial<Omit<Input<'bookings:create'>, 'dishes' | 'services'>> & {
  dishes?: { dishId: number; note?: string }[]
  services?: { serviceId: number; quantity: number }[]
}

function confirmed({ name, unitPrice }: { name: string; unitPrice: bigint }) {
  return { name, unitPrice: Number(unitPrice) }
}

/** Phiếu hợp lệ: sảnh Hướng Dương (loại A, 20 bàn, tối thiểu 1.000.000 đồng/bàn), đơn giá bàn đúng 1.000.000. */
export async function bookingData(change: BookingChanges = {}): Promise<Input<'bookings:create'>> {
  const { dishes = [{ dishId: await dishId(1_000_000) }], services = [], ...fields } = change
  const hall = await db.hall.findUnique({ where: fields.hallId ? { id: fields.hallId } : { name: 'Hướng Dương' } })
  const shift = await db.shift.findUnique({ where: fields.shiftId ? { id: fields.shiftId } : { name: 'Trưa' } })
  return {
    groomName: 'Nguyễn Văn An',
    brideName: 'Trần Thị Bình',
    phone: '0901234567',
    eventDate: '2026-12-20',
    shiftId: fields.shiftId ?? shift!.id,
    hallId: fields.hallId ?? hall!.id,
    confirmedSlot: { hallName: hall?.name ?? '?', shiftName: shift?.name ?? '?', shiftTime: shift?.time ?? '?' },
    tableCount: 10,
    spareTables: 2,
    depositAmount: 1_000_000,
    dishes: await Promise.all(
      dishes.map(async (line) => ({
        ...line,
        confirmed: confirmed(await db.dish.findUniqueOrThrow({ where: { id: line.dishId } }))
      }))
    ),
    services: await Promise.all(
      services.map(async (line) => ({
        ...line,
        confirmed: confirmed(await db.service.findUniqueOrThrow({ where: { id: line.serviceId } }))
      }))
    ),
    ...fields
  }
}

/** Món ăn có giá cho trước, tạo khi chưa có. */
export async function dishId(unitPrice: number): Promise<number> {
  const name = `Món kiểm thử ${unitPrice}`
  return (await db.dish.upsert({ where: { name }, create: { name, unitPrice }, update: {} })).id
}

export async function serviceId(name: string, unitPrice: number): Promise<number> {
  return (await db.service.upsert({ where: { name }, create: { name, unitPrice }, update: {} })).id
}
