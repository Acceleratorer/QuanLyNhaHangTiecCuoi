// Kiểm thử hệ thống: hiệu năng, tải đồng thời và phục hồi khi mất kết nối.
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createDb } from '../../src/main/lib/db'
import { bookingData, db, loggedIn, PASSWORD, reset, TODAY, workstation } from './helpers'

const BOOKINGS = 10_000

beforeAll(async () => {
  await reset()
  // 10.000 tiệc rải trên 8 sảnh, 2 ca, khoảng 625 ngày; một nửa đã có hóa đơn.
  await db.$executeRaw`
    INSERT INTO bookings (groom_name, bride_name, phone, event_date, booked_at, hall_id, shift_id, created_by,
                          table_count, spare_tables, table_price, deposit_amount, hall_type_name, shift_time,
                          hall_name, shift_name)
    SELECT 'Chú rể ' || n, 'Cô dâu ' || n, '09' || lpad(n::text, 8, '0'),
           DATE '2025-01-01' + n / 16, DATE '2024-12-01', n % 8 + 1, (n / 8) % 2 + 1, 1, 10, 0, 1000000, 0,
           t.name, s.time, h.name, s.name
    FROM generate_series(0, ${BOOKINGS - 1}) AS n
    JOIN halls h ON h.id = n % 8 + 1
    JOIN hall_types t ON t.id = h.hall_type_id
    JOIN shifts s ON s.id = (n / 8) % 2 + 1`
  await db.$executeRaw`
    INSERT INTO invoices (booking_id, paid_at, table_count, table_price, deposit_amount, table_total, service_total,
                          total, penalty, remaining_amount)
    SELECT id, event_date, 10, 1000000, 0, 10000000, 0, 10000000, 0, 10000000 FROM bookings WHERE id % 2 = 0`
  await db.$executeRaw`ANALYZE`
}, 60_000)
afterAll(async () => {
  await reset()
  await db.$disconnect()
})

/** Thời gian ở phân vị 95 của nhiều lần chạy, đơn vị mili giây. */
async function p95(runs: number, action: (run: number) => Promise<unknown>): Promise<number> {
  const times: number[] = []
  for (let run = 0; run < runs; run++) {
    const start = performance.now()
    await action(run)
    times.push(performance.now() - start)
  }
  times.sort((a, b) => a - b)
  return times[Math.ceil(runs * 0.95) - 1]!
}

describe('Hiệu năng với 10.000 tiệc', () => {
  it('TC-P-01 tra cứu dưới 1 giây (p95)', async () => {
    const station = await loggedIn('tiepnhan')
    const time = await p95(40, (run) => station.ok('bookings:search', { keyword: `rể ${run * 7}` }))
    console.info(`[đo] tra cứu theo tên, p95 = ${time.toFixed(1)} ms`)
    expect(time).toBeLessThan(1000)
  })

  it('TC-P-02 báo cáo tháng dưới 3 giây (p95)', async () => {
    const station = await loggedIn('quanly')
    const time = await p95(20, (run) => station.ok('reports:monthly', { month: (run % 12) + 1, year: 2025 }))
    console.info(`[đo] báo cáo tháng, p95 = ${time.toFixed(1)} ms`)
    expect(time).toBeLessThan(3000)
  })
})

describe('Tải đồng thời', () => {
  it('TC-P-03 10 máy trạm gửi 500 yêu cầu trộn, không lỗi hệ thống', async () => {
    // Mỗi máy trạm có nhóm kết nối riêng như khi chạy thật.
    const pools = Array.from({ length: 10 }, () => createDb(process.env.TEST_DATABASE_URL!))
    const stations = await Promise.all(pools.map((pool) => loggedIn('quanly', TODAY, pool)))
    const template = await bookingData()
    const start = performance.now()
    const results = await Promise.all(
      stations.map(async (station, index) => {
        const answers: { ok: boolean }[] = []
        // 10 lượt, mỗi lượt gửi cùng lúc 1 phiếu đặt và 4 lần tra cứu, bằng số kết nối của một máy.
        for (let round = 0; round < 10; round++) {
          const day = String(round * 2 + 1).padStart(2, '0')
          const booking = { ...template, eventDate: `2028-0${(index % 9) + 1}-${day}` }
          const searches = [1, 2, 3, 4].map((n) =>
            station.call('bookings:search', { keyword: `dâu ${index * (round * 5 + n)}` })
          )
          answers.push(...(await Promise.all([station.call('bookings:create', booking), ...searches])))
        }
        return answers
      })
    ).then((answers) => answers.flat())
    console.info(`[đo] 500 yêu cầu trong ${(performance.now() - start).toFixed(0)} ms`)
    await Promise.all(pools.map((pool) => pool.$disconnect()))
    expect(results).toHaveLength(500)
    expect(stations.flatMap((station) => station.errors)).toEqual([])
    // Máy 1 và máy 10 đặt cùng 10 suất nên đúng 10 yêu cầu bị từ chối vì trùng.
    expect(results.filter((result) => !result.ok)).toHaveLength(10)
  })
})

describe('Phục hồi', () => {
  it('TC-R-01 máy chủ CSDL cắt kết nối: thao tác sau tự nối lại', async () => {
    const own = createDb(process.env.TEST_DATABASE_URL!)
    const station = workstation('2026-12-10', own)
    await station.ok('auth:login', { username: 'tiepnhan', password: PASSWORD })
    await db.$executeRaw`
      SELECT pg_terminate_backend(pid) FROM pg_stat_activity
      WHERE datname = current_database() AND pid <> pg_backend_pid()`
    // Lần đầu có thể nhận lỗi kết nối nhưng phải là thông báo hiểu được, sau đó phải hoạt động lại.
    const first = await station.call('halls:list', undefined)
    if (!first.ok) expect(first.error).toMatch(/Mất kết nối/)
    expect((await station.call('halls:list', undefined)).ok).toBe(true)
    await own.$disconnect()
  })

  it('TC-R-02 không có máy chủ CSDL: báo mất kết nối, không treo, không lộ chi tiết', async () => {
    const offline = createDb('postgresql://nobody:none@127.0.0.1:1/none')
    const station = workstation('2026-12-10', offline)
    const start = performance.now()
    const result = await station.call('auth:login', { username: 'tiepnhan', password: PASSWORD })
    expect(result).toEqual({ ok: false, error: 'Mất kết nối cơ sở dữ liệu, hãy kiểm tra mạng rồi thử lại' })
    expect(performance.now() - start).toBeLessThan(6000)
    expect(station.errors).toHaveLength(1)
    await offline.$disconnect()
  })

  it('TC-R-03 lỗi giữa chừng khi lưu phiếu thì không để lại dữ liệu dở dang', async () => {
    const station = await loggedIn('tiepnhan')
    const before = await db.booking.count()
    await db.$executeRaw`ALTER TABLE booking_services ADD CONSTRAINT test_break CHECK (quantity <> 77)`
    try {
      const data = await bookingData({ eventDate: '2029-01-01', services: [{ serviceId: 1, quantity: 77 }] })
      expect(await station.call('bookings:create', data)).toMatchObject({ ok: false, error: /lỗi hệ thống/ })
    } finally {
      await db.$executeRaw`ALTER TABLE booking_services DROP CONSTRAINT test_break`
    }
    expect(await db.booking.count()).toBe(before)
  })
})
