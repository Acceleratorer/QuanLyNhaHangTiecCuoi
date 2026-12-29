// F02: lập phiếu đặt tiệc (BM2). F03: tra cứu tiệc (BM3) và xem chi tiết phiếu.
import type { z } from 'zod'
import { fitsHall, serviceTotalOf, tablePriceOf } from '../../../shared/rules'
import type { bookingFilter, bookingInput } from '../../../shared/schemas'
import { toDate, toIso } from '../../lib/db'
import { AppError, rejectDuplicate } from '../../lib/errors'
import type { Context } from '../../lib/route'

/** Số dòng tối đa trả về cho một lần tra cứu. */
const SEARCH_LIMIT = 200

const vnd = (value: number) => `${value.toLocaleString('vi-VN')} ₫`

/** Lập phiếu: kiểm tra QĐ1, QĐ2, sức chứa, tiền cọc rồi lưu phiếu và chi tiết trong một transaction. */
export async function createBooking({ db, user, today }: Context, input: z.output<typeof bookingInput>) {
  if (input.eventDate < today) throw new AppError('Ngày tổ chức đã qua, hãy chọn ngày khác')

  const dishIds = input.dishes.map((line) => line.dishId)
  const serviceIds = input.services.map((line) => line.serviceId)
  const [hall, shift, dishes, services] = await Promise.all([
    db.hall.findFirst({ where: { id: input.hallId, isActive: true }, include: { hallType: true } }),
    db.shift.findFirst({ where: { id: input.shiftId, isActive: true } }),
    db.dish.findMany({ where: { id: { in: dishIds }, isActive: true } }),
    db.service.findMany({ where: { id: { in: serviceIds }, isActive: true } })
  ])
  if (!hall || !hall.hallType.isActive) throw new AppError('Sảnh hoặc loại sảnh không còn được sử dụng')
  if (!shift) throw new AppError('Ca không còn được sử dụng')
  if (dishes.length !== dishIds.length) throw new AppError('Có món ăn không còn được phục vụ')
  if (services.length !== serviceIds.length) throw new AppError('Có dịch vụ không còn được cung cấp')
  if (!fitsHall(input.tableCount, input.spareTables, hall.maxTables))
    throw new AppError(`Sảnh ${hall.name} chỉ chứa tối đa ${hall.maxTables} bàn, tính cả bàn dự trữ`)

  // Đơn giá luôn lấy từ CSDL, không tin giá do giao diện gửi lên.
  const dishPrice = new Map(dishes.map((dish) => [dish.id, Number(dish.unitPrice)]))
  const servicePrice = new Map(services.map((service) => [service.id, Number(service.unitPrice)]))
  const dishLines = input.dishes.map((line) => ({ ...line, unitPrice: dishPrice.get(line.dishId)! }))
  const serviceLines = input.services.map((line) => ({ ...line, unitPrice: servicePrice.get(line.serviceId)! }))

  const tablePrice = tablePriceOf(dishLines)
  const minPrice = Number(hall.hallType.minPricePerTable)
  if (tablePrice < minPrice)
    throw new AppError(
      `Đơn giá bàn ${vnd(tablePrice)} thấp hơn mức tối thiểu ${vnd(minPrice)} của loại sảnh ${hall.hallType.name}`
    )
  const estimate = tablePrice * input.tableCount + serviceTotalOf(serviceLines)
  if (input.depositAmount > estimate)
    throw new AppError(`Tiền đặt cọc không được vượt tổng tiền dự kiến ${vnd(estimate)}`)

  const { dishes: _dishes, services: _services, eventDate, ...fields } = input
  // Ràng buộc unique (sảnh, ca, ngày) quyết định cuối cùng khi hai máy lưu cùng lúc.
  const booking = await rejectDuplicate('Sảnh đã có tiệc trong ngày và ca này, hãy chọn sảnh, ngày hoặc ca khác', () =>
    db.booking.create({
      data: {
        ...fields,
        hallTypeName: hall.hallType.name,
        shiftTime: shift.time,
        eventDate: toDate(eventDate),
        bookedAt: toDate(today),
        createdById: user.id,
        tablePrice,
        dishes: { create: dishLines },
        services: { create: serviceLines }
      }
    })
  )
  return { id: booking.id }
}

/** Tra cứu theo các tiêu chí; bỏ trống tiêu chí thì trả về các tiệc mới nhất. */
export async function searchBookings({ db }: Context, filter: z.output<typeof bookingFilter>) {
  if (filter.fromDate && filter.toDate && filter.fromDate > filter.toDate)
    throw new AppError('Khoảng ngày không hợp lệ: từ ngày phải trước đến ngày')
  // Prisma không thoát ký tự đại diện của LIKE, nên % và _ phải được đổi thành ký tự thường.
  const contains = { contains: filter.keyword.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' as const }
  const rows = await db.booking.findMany({
    where: {
      ...(filter.keyword && { OR: [{ groomName: contains }, { brideName: contains }, { phone: contains }] }),
      eventDate: {
        gte: filter.fromDate && toDate(filter.fromDate),
        lte: filter.toDate && toDate(filter.toDate)
      },
      hallId: filter.hallId,
      shiftId: filter.shiftId,
      ...(filter.unpaidOnly && { invoice: null })
    },
    include: { hall: true, shift: true, invoice: { select: { id: true } } },
    orderBy: [{ eventDate: 'desc' }, { id: 'desc' }],
    take: SEARCH_LIMIT
  })
  return rows.map((row) => ({
    id: row.id,
    groomName: row.groomName,
    brideName: row.brideName,
    phone: row.phone,
    hallName: row.hall.name,
    eventDate: toIso(row.eventDate),
    shiftName: row.shift.name,
    shiftTime: row.shiftTime,
    tableCount: row.tableCount,
    paid: row.invoice !== null
  }))
}

/** Chi tiết phiếu với đơn giá đã ghi lúc đặt. */
export async function getBooking({ db }: Pick<Context, 'db'>, id: number) {
  const row = await db.booking.findUnique({
    where: { id },
    include: {
      hall: { include: { hallType: true } },
      shift: true,
      createdBy: { select: { fullName: true } },
      dishes: { include: { dish: true }, orderBy: { dishId: 'asc' } },
      services: { include: { service: true }, orderBy: { serviceId: 'asc' } },
      invoice: { select: { id: true } }
    }
  })
  if (!row) throw new AppError('Không tìm thấy phiếu đặt tiệc')
  return {
    id: row.id,
    groomName: row.groomName,
    brideName: row.brideName,
    phone: row.phone,
    eventDate: toIso(row.eventDate),
    bookedAt: toIso(row.bookedAt),
    shiftName: row.shift.name,
    shiftTime: row.shiftTime,
    hallName: row.hall.name,
    hallTypeName: row.hallTypeName,
    tableCount: row.tableCount,
    spareTables: row.spareTables,
    tablePrice: Number(row.tablePrice),
    depositAmount: Number(row.depositAmount),
    note: row.note,
    createdBy: row.createdBy.fullName,
    invoiceId: row.invoice?.id ?? null,
    dishes: row.dishes.map((line) => ({
      dishId: line.dishId,
      name: line.dish.name,
      unitPrice: Number(line.unitPrice),
      note: line.note
    })),
    services: row.services.map((line) => ({
      serviceId: line.serviceId,
      name: line.service.name,
      quantity: line.quantity,
      unitPrice: Number(line.unitPrice)
    }))
  }
}
