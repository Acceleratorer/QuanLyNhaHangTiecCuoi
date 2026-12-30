import { afterAll, beforeEach, expect, it } from 'vitest'
import { bookingData, db, loggedIn, reset, serviceId, TODAY } from './helpers'

let manager: Awaited<ReturnType<typeof loggedIn>>
beforeEach(async () => {
  await reset()
  manager = await loggedIn('quanly')
})
afterAll(() => db.$disconnect())

it('TC-F06-07 thêm, sửa và kích hoạt lại ca đều phải kiểm tra giờ trùng', async () => {
  const morning = { name: 'Sáng', time: '07:00 - 10:00' }
  await manager.ok('shifts:save', morning)
  const { id } = await db.shift.findUniqueOrThrow({ where: { name: morning.name } })
  const conflict = { name: morning.name, time: '09:00 - 10:01' }
  expect(await manager.call('shifts:save', { ...conflict, id })).toMatchObject({ ok: false, error: /Trưa/ })
  await manager.ok('bookings:create', await bookingData({ shiftId: id }))
  expect(await manager.ok('shifts:remove', { id })).toEqual({ deactivated: true })
  expect(await manager.call('shifts:save', conflict)).toMatchObject({ ok: false, error: /Trưa/ })
  expect(await manager.call('shifts:save', { name: 'Ca khác', time: '10:00 - 14:00' })).toMatchObject({ ok: false })
  await manager.ok('shifts:save', morning)
  expect(await db.shift.findUniqueOrThrow({ where: { id } })).toMatchObject({ ...morning, isActive: true })
})

it('TC-F06-08 hai quản lý đồng thời thêm ca giao giờ chỉ lưu được một', async () => {
  const other = await loggedIn('quanly')
  const results = await Promise.all([
    manager.call('shifts:save', { name: 'Sáng A', time: '07:00 - 09:00' }),
    other.call('shifts:save', { name: 'Sáng B', time: '08:00 - 10:00' })
  ])
  expect(results.filter((r) => r.ok)).toHaveLength(1)
  expect(results.find((r) => !r.ok)).toMatchObject({ error: /giao với ca/ })
})

it('TC-F02-11 lịch và thao tác lưu cùng đối chiếu giờ trên phiếu cũ sau khi đổi ca', async () => {
  const original = await bookingData()
  await manager.ok('bookings:create', original)
  await manager.ok('shifts:save', { id: original.shiftId, name: 'Trưa', time: '14:00 - 16:00' })
  await manager.ok('shifts:save', { name: 'Ca mới', time: '09:00 - 11:00' })
  const added = await db.shift.findUniqueOrThrow({ where: { name: 'Ca mới' } })
  for (const shiftId of [original.shiftId, added.id]) {
    const halls = await manager.ok('halls:availability', { shiftId, eventDate: original.eventDate })
    expect(halls.find((hall) => hall.id === original.hallId)?.available).toBe(false)
    expect(await manager.call('bookings:create', await bookingData({ shiftId }))).toMatchObject({
      ok: false,
      error: /Sảnh đã có tiệc/
    })
  }
  const eventDate = '2026-12-21'
  expect(await manager.call('bookings:create', { ...original, eventDate })).toMatchObject({
    ok: false,
    error: /đã thay đổi/
  })
  await manager.ok('bookings:create', await bookingData({ eventDate, shiftId: added.id }))
})

it('TC-F02-12 hai mã ca cũ giao giờ, hai máy cùng lưu chỉ thành công một lần', async () => {
  const other = await loggedIn('tiepnhan')
  const shift = await db.shift.create({ data: { name: 'Ca cũ', time: '13:30 - 15:00' } })
  const first = await bookingData()
  const second = await bookingData({ shiftId: shift.id })
  const results = await Promise.all([manager.call('bookings:create', first), other.call('bookings:create', second)])
  expect(results.filter((r) => r.ok)).toHaveLength(1)
  expect(results.find((r) => !r.ok)).toMatchObject({ error: /Sảnh đã có tiệc/ })
  expect(await db.booking.count()).toBe(1)
})

it('TC-F02-13 từ chối giá dịch vụ vừa đổi, chỉ lưu sau khi đã xem giá mới', async () => {
  const id = await serviceId('Dịch vụ thử', 500_000)
  const options = { services: [{ serviceId: id, quantity: 2 }] }
  const old = await bookingData(options)
  await manager.ok('services:save', { id, name: 'Dịch vụ thử', unitPrice: 900_000 })
  expect(await manager.call('bookings:create', old)).toMatchObject({ ok: false, error: /đơn giá/ })
  expect(await db.booking.count()).toBe(0)
  const { id: bookingId } = await manager.ok('bookings:create', await bookingData(options))
  expect((await manager.ok('invoices:preview', { bookingId, paidAt: TODAY })).total).toBe(11_800_000)
})

it('TC-F02-14 giá món và dịch vụ bù trừ nhau vẫn phải xác nhận lại từng dòng', async () => {
  const id = await serviceId('Dịch vụ thử', 500_000)
  const data = await bookingData({ services: [{ serviceId: id, quantity: 2 }] })
  const dish = data.dishes[0]!
  await manager.ok('dishes:save', { id: dish.dishId, name: dish.confirmed.name, unitPrice: 1_050_000 })
  await manager.ok('services:save', { id, name: 'Dịch vụ thử', unitPrice: 250_000 })
  expect(await manager.call('bookings:create', data)).toMatchObject({ ok: false, error: /Món kiểm thử/ })
  expect(await db.booking.count()).toBe(0)
})

it('TC-F06-09 đổi tên danh mục không sửa tra cứu, phiếu và hóa đơn lập sau đó', async () => {
  const id = await serviceId('Dịch vụ thử', 500_000)
  const data = await bookingData({ services: [{ serviceId: id, quantity: 2 }] })
  const { id: bookingId } = await manager.ok('bookings:create', data)
  const original = await manager.ok('bookings:get', { id: bookingId })
  await manager.ok('services:save', { id, name: 'Dịch vụ khác', unitPrice: 900_000 })
  await manager.ok('dishes:save', { id: data.dishes[0]!.dishId, name: 'Món khác', unitPrice: 1_250_000 })
  await manager.ok('shifts:save', { id: data.shiftId, name: 'Ca mới', time: data.confirmedSlot.shiftTime })
  const hall = await db.hall.findUniqueOrThrow({ where: { id: data.hallId } })
  await manager.ok('halls:save', { ...hall, name: 'Sảnh mới' })
  expect(await manager.ok('bookings:get', { id: bookingId })).toEqual(original)
  expect(await manager.ok('bookings:search', {})).toMatchObject([{ hallName: 'Hướng Dương', shiftName: 'Trưa' }])
  const invoice = { bookingId, paidAt: TODAY }
  const preview = await manager.ok('invoices:preview', invoice)
  expect(preview.booking.services).toEqual(original.services)
  const saved = await manager.ok('invoices:create', { ...invoice, confirmedRegulation: preview })
  expect(await manager.ok('invoices:get', saved)).toMatchObject({
    hallName: 'Hướng Dương',
    shiftName: 'Trưa',
    total: 11_000_000,
    details: [{ serviceName: 'Dịch vụ thử', unitPrice: 500_000 }]
  })
})
