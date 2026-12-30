// F01, F02, F03: sảnh, nhận đặt tiệc và tra cứu trên PostgreSQL thật.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { bookingData, db, dishId, loggedIn, reset, serviceId, TODAY } from './helpers'

let reception: Awaited<ReturnType<typeof loggedIn>>
beforeAll(async () => {
  await reset()
  reception = await loggedIn('tiepnhan')
})
beforeEach(() => db.booking.deleteMany())
afterAll(() => db.$disconnect())

const hallId = async (name: string) => (await db.hall.findUniqueOrThrow({ where: { name } })).id
const shiftId = async (name: string) => (await db.shift.findUniqueOrThrow({ where: { name } })).id

describe('F01 Tiếp nhận sảnh', () => {
  it('TC-F01-01 danh sách sảnh hiện giá tối thiểu theo loại sảnh', async () => {
    const halls = await reception.ok('halls:list', undefined)
    expect(halls).toHaveLength(8)
    expect(halls.find((hall) => hall.name === 'Hoàng Gia')).toMatchObject({
      hallTypeName: 'E',
      minPricePerTable: 1_600_000,
      maxTables: 80
    })
  })

  it('TC-F01-02 thêm rồi sửa sảnh', async () => {
    const type = await db.hallType.findUniqueOrThrow({ where: { name: 'B' } })
    await reception.ok('halls:save', { name: 'Thiên Nga', hallTypeId: type.id, maxTables: 15 })
    const id = await hallId('Thiên Nga')
    await reception.ok('halls:save', { id, name: 'Thiên Nga', hallTypeId: type.id, maxTables: 18, note: 'Tầng 2' })
    const saved = (await reception.ok('halls:list', undefined)).find((hall) => hall.id === id)
    expect(saved).toMatchObject({ maxTables: 18, note: 'Tầng 2', minPricePerTable: 1_100_000 })
    expect(await reception.ok('halls:remove', { id })).toEqual({ deactivated: false })
    expect(await db.hall.findUnique({ where: { id } })).toBeNull()
  })

  it('TC-F01-03 từ chối tên sảnh trùng', async () => {
    const type = await db.hallType.findFirstOrThrow()
    expect(
      await reception.call('halls:save', { name: 'Hướng Dương', hallTypeId: type.id, maxTables: 10 })
    ).toMatchObject({ ok: false, error: 'Đã có sảnh tên "Hướng Dương"' })
  })

  it('TC-F01-04 sảnh đã có tiệc chỉ ngừng sử dụng, phiếu cũ vẫn xem được', async () => {
    const hall = await hallId('Cẩm Tú')
    const { id } = await reception.ok('bookings:create', await bookingData({ hallId: hall }))
    expect(await reception.ok('halls:remove', { id: hall })).toEqual({ deactivated: true })
    expect((await reception.ok('halls:list', undefined)).some((row) => row.id === hall)).toBe(false)
    expect((await reception.ok('bookings:get', { id })).hallName).toBe('Cẩm Tú')
    await db.hall.update({ where: { id: hall }, data: { isActive: true } })
  })
})

describe('F02 Nhận đặt tiệc', () => {
  it('TC-F02-01 lưu phiếu đầy đủ món ăn và dịch vụ', async () => {
    const led = await serviceId('Dịch vụ kiểm thử', 500_000)
    const { id } = await reception.ok(
      'bookings:create',
      await bookingData({ services: [{ serviceId: led, quantity: 2 }], note: 'Bàn chay cho 2 khách' })
    )
    expect(await reception.ok('bookings:get', { id })).toMatchObject({
      eventDate: '2026-12-20',
      bookedAt: TODAY,
      hallName: 'Hướng Dương',
      tablePrice: 1_000_000,
      depositAmount: 1_000_000,
      createdBy: 'Nhân viên tiếp nhận',
      note: 'Bàn chay cho 2 khách',
      invoiceId: null,
      dishes: [{ unitPrice: 1_000_000 }],
      services: [{ quantity: 2, unitPrice: 500_000 }]
    })
  })

  it('TC-F02-02 từ chối trùng sảnh, ngày và ca (QĐ2)', async () => {
    await reception.ok('bookings:create', await bookingData())
    expect(await reception.call('bookings:create', await bookingData({ groomName: 'Người khác' }))).toMatchObject({
      ok: false,
      error: /Sảnh đã có tiệc/
    })
    expect(await db.booking.count()).toBe(1)
  })

  it('TC-F02-03 khác ca, khác ngày hoặc khác sảnh thì đặt được', async () => {
    await reception.ok('bookings:create', await bookingData())
    await reception.ok('bookings:create', await bookingData({ shiftId: await shiftId('Tối') }))
    await reception.ok('bookings:create', await bookingData({ eventDate: '2026-12-21' }))
    await reception.ok('bookings:create', await bookingData({ hallId: await hallId('Cẩm Tú') }))
    expect(await db.booking.count()).toBe(4)
  })

  it.each([
    ['hôm qua', '2026-12-09', false],
    ['hôm nay', '2026-12-10', true],
    ['ngày mai', '2026-12-11', true]
  ])('TC-F02-04 ngày tổ chức là %s', async (_name, eventDate, expected) => {
    expect((await reception.call('bookings:create', await bookingData({ eventDate }))).ok).toBe(expected)
  })

  it.each([
    [17, 2, true],
    [18, 2, true],
    [19, 2, false]
  ])('TC-F02-05 sảnh 20 bàn: đặt %i, dự trữ %i', async (tableCount, spareTables, expected) => {
    const result = await reception.call('bookings:create', await bookingData({ tableCount, spareTables }))
    expect(result.ok).toBe(expected)
  })

  it.each([
    [999_999, false],
    [1_000_000, true],
    [1_000_001, true]
  ])('TC-F02-06 đơn giá bàn %i so với mức tối thiểu 1.000.000 (QĐ1)', async (price, expected) => {
    const result = await reception.call(
      'bookings:create',
      await bookingData({ dishes: [{ dishId: await dishId(price) }] })
    )
    expect(result.ok).toBe(expected)
  })

  it.each([
    [0, true],
    [10_000_000, true],
    [10_000_001, false]
  ])('TC-F02-07 tiền cọc %i khi tổng dự kiến 10.000.000', async (depositAmount, expected) => {
    expect((await reception.call('bookings:create', await bookingData({ depositAmount }))).ok).toBe(expected)
  })

  it('TC-F02-08 từ chối món, dịch vụ, ca, sảnh đã ngừng sử dụng', async () => {
    const dish = await dishId(1_500_000)
    await db.dish.update({ where: { id: dish }, data: { isActive: false } })
    expect(await reception.call('bookings:create', await bookingData({ dishes: [{ dishId: dish }] }))).toMatchObject({
      ok: false,
      error: 'Có món ăn không còn được phục vụ'
    })
    const service = await serviceId('Dịch vụ ngừng cung cấp', 100_000)
    await db.service.update({ where: { id: service }, data: { isActive: false } })
    expect(
      await reception.call('bookings:create', await bookingData({ services: [{ serviceId: service, quantity: 1 }] }))
    ).toMatchObject({ ok: false, error: 'Có dịch vụ không còn được cung cấp' })
    expect((await reception.call('bookings:create', await bookingData({ shiftId: 999 }))).ok).toBe(false)
    expect((await reception.call('bookings:create', await bookingData({ hallId: 999 }))).ok).toBe(false)
  })

  it('TC-F02-09 tra sảnh trống phản ánh ngay phiếu vừa lưu', async () => {
    const data = await bookingData()
    const query = { eventDate: data.eventDate, shiftId: data.shiftId }
    const isFree = async () =>
      (await reception.ok('halls:availability', query)).find((hall) => hall.id === data.hallId)?.available
    expect(await isFree()).toBe(true)
    await reception.ok('bookings:create', data)
    expect(await isFree()).toBe(false)
  })

  it('TC-F02-10 hai máy lưu cùng lúc: chỉ một phiếu thành công', async () => {
    const stations = await Promise.all([loggedIn('tiepnhan'), loggedIn('quanly')])
    for (let round = 1; round <= 10; round++) {
      const data = await bookingData({ eventDate: `2027-01-${String(round).padStart(2, '0')}` })
      const results = await Promise.all(stations.map((station) => station.call('bookings:create', data)))
      expect(results.filter((result) => result.ok)).toHaveLength(1)
      expect(results.find((result) => !result.ok)).toMatchObject({ error: /Sảnh đã có tiệc/ })
    }
    expect(await db.booking.count()).toBe(10)
  })
})

describe('F03 Tra cứu tiệc', () => {
  beforeEach(async () => {
    await reception.ok('bookings:create', await bookingData())
    await reception.ok(
      'bookings:create',
      await bookingData({
        groomName: 'Đỗ Thành Long',
        brideName: 'Ngô Bảo Ngọc',
        phone: '0987654321',
        eventDate: '2026-12-25',
        shiftId: await shiftId('Tối'),
        hallId: await hallId('Cẩm Tú')
      })
    )
  })

  it.each([
    ['tên chú rể', 'Thành Long', 1],
    ['tên cô dâu', 'Bình', 1],
    ['không phân biệt hoa thường, có dấu', 'ĐỖ THÀNH', 1],
    ['một phần số điện thoại', '98765', 1],
    ['bỏ trống', '', 2],
    ['không có kết quả', 'Không tồn tại', 0],
    ['ký tự đại diện của LIKE', '%', 0]
  ])('TC-F03-01 tìm theo %s', async (_name, keyword, expected) => {
    expect(await reception.ok('bookings:search', { keyword })).toHaveLength(expected)
  })

  it('TC-F03-02 lọc theo khoảng ngày gồm cả hai đầu, theo sảnh và ca', async () => {
    const count = async (filter: object) => (await reception.ok('bookings:search', filter)).length
    expect(await count({ fromDate: '2026-12-20', toDate: '2026-12-25' })).toBe(2)
    expect(await count({ fromDate: '2026-12-21' })).toBe(1)
    expect(await count({ toDate: '2026-12-24' })).toBe(1)
    expect(await count({ hallId: await hallId('Cẩm Tú') })).toBe(1)
    expect(await count({ shiftId: await shiftId('Trưa') })).toBe(1)
    expect(await count({ shiftId: await shiftId('Trưa'), hallId: await hallId('Cẩm Tú') })).toBe(0)
  })

  it('TC-F03-03 khoảng ngày ngược bị từ chối', async () => {
    expect(await reception.call('bookings:search', { fromDate: '2026-12-25', toDate: '2026-12-20' })).toMatchObject({
      ok: false,
      error: /Khoảng ngày không hợp lệ/
    })
  })

  it('TC-F03-04 đủ cột của BM3, mới nhất đứng trước', async () => {
    const rows = await reception.ok('bookings:search', {})
    expect(rows[0]).toMatchObject({
      groomName: 'Đỗ Thành Long',
      brideName: 'Ngô Bảo Ngọc',
      hallName: 'Cẩm Tú',
      eventDate: '2026-12-25',
      shiftName: 'Tối',
      tableCount: 10,
      paid: false
    })
  })

  it('TC-F03-05 phiếu không tồn tại', async () => {
    expect(await reception.call('bookings:get', { id: 999_999 })).toEqual({
      ok: false,
      error: 'Không tìm thấy phiếu đặt tiệc'
    })
  })
})
