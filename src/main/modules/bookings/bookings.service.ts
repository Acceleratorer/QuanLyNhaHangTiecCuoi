// F02: lập phiếu đặt tiệc (BM2). F03: tra cứu tiệc (BM3) và xem chi tiết phiếu.
import type { z } from 'zod'
import { fitsHall, serviceTotalOf, tablePriceOf } from '../../../shared/rules'
import type { bookingFilter, bookingInput } from '../../../shared/schemas'
import { conflictsWithBooking, shiftRange } from '../../../shared/shifts'
import { Prisma } from '../../generated/prisma/client'
import { toDate, toIso } from '../../lib/db'
import { AppError, rejectDuplicate } from '../../lib/errors'
import type { Context } from '../../lib/route'

/** Số dòng tối đa trả về cho một lần tra cứu. */
const SEARCH_LIMIT = 200

const vnd = (value: number) => `${value.toLocaleString('vi-VN')} ₫`

const occupied = 'Sảnh đã có tiệc trong ngày và khung giờ này, hãy chọn sảnh, ngày hoặc ca khác'

type CatalogItem = { id: number; name: string; unitPrice: bigint }

function checkItem(item: CatalogItem, confirmed: { name: string; unitPrice: number }) {
  if (item.name !== confirmed.name || Number(item.unitPrice) !== confirmed.unitPrice)
    throw new AppError(`Tên hoặc đơn giá của “${confirmed.name}” đã thay đổi. Hãy kiểm tra lại phiếu trước khi lưu.`)
}

/** Kiểm tra và lưu trong cùng giao dịch, giữ khóa trên các dòng giá cho đến khi ghi xong. */
export async function createBooking({ db, user, today }: Context, input: z.output<typeof bookingInput>) {
  if (input.eventDate < today) throw new AppError('Ngày tổ chức đã qua, hãy chọn ngày khác')
  const { dishes, services, eventDate, confirmedSlot, ...fields } = input
  const date = toDate(eventDate)

  return rejectDuplicate(occupied, () =>
    db.$transaction(
      async (tx) => {
        // Hai máy đặt cùng sảnh phải lần lượt kiểm tra lịch, kể cả khi mã ca khác nhau.
        await tx.$queryRaw`SELECT id FROM halls WHERE id = ${input.hallId} FOR UPDATE`
        await tx.$queryRaw`SELECT id FROM shifts WHERE id = ${input.shiftId} FOR SHARE`
        const hall = await tx.hall.findFirst({
          where: { id: input.hallId, isActive: true },
          include: { hallType: true }
        })
        const shift = await tx.shift.findFirst({ where: { id: input.shiftId, isActive: true } })
        if (!hall || !hall.hallType.isActive) throw new AppError('Sảnh hoặc loại sảnh không còn được sử dụng')
        if (!shift || !shiftRange(shift.time)) throw new AppError('Ca không còn sử dụng hoặc giờ ca không hợp lệ')
        if (
          hall.name !== confirmedSlot.hallName ||
          shift.name !== confirmedSlot.shiftName ||
          shift.time !== confirmedSlot.shiftTime
        )
          throw new AppError('Thông tin sảnh hoặc ca đã thay đổi. Hãy kiểm tra lại lịch trước khi lưu.')
        if (!fitsHall(input.tableCount, input.spareTables, hall.maxTables))
          throw new AppError(`Sảnh ${hall.name} chỉ chứa tối đa ${hall.maxTables} bàn, tính cả bàn dự trữ`)

        const bookings = await tx.booking.findMany({
          where: { hallId: hall.id, eventDate: date },
          select: { shiftId: true, shiftTime: true }
        })
        if (bookings.some((booking) => conflictsWithBooking(shift, booking))) throw new AppError(occupied)

        const menu = await tx.$queryRaw<CatalogItem[]>`
        SELECT id, name, unit_price AS "unitPrice" FROM dishes
        WHERE is_active AND id IN (${Prisma.join(dishes.map((line) => line.dishId))}) ORDER BY id FOR SHARE`
        const extras = services.length
          ? await tx.$queryRaw<CatalogItem[]>`
            SELECT id, name, unit_price AS "unitPrice" FROM services
            WHERE is_active AND id IN (${Prisma.join(services.map((line) => line.serviceId))}) ORDER BY id FOR SHARE`
          : []
        // Chỉ so sánh với thông tin đã hiển thị. Tên và giá ghi vào phiếu luôn lấy từ CSDL.
        const dishLines = dishes.map(({ dishId, note, confirmed }) => {
          const dish = menu.find((item) => item.id === dishId)
          if (!dish) throw new AppError('Có món ăn không còn được phục vụ')
          checkItem(dish, confirmed)
          return { dishId, note, dishName: dish.name, unitPrice: Number(dish.unitPrice) }
        })
        const serviceLines = services.map(({ serviceId, quantity, confirmed }) => {
          const service = extras.find((item) => item.id === serviceId)
          if (!service) throw new AppError('Có dịch vụ không còn được cung cấp')
          checkItem(service, confirmed)
          return { serviceId, quantity, serviceName: service.name, unitPrice: Number(service.unitPrice) }
        })

        const tablePrice = tablePriceOf(dishLines)
        const minPrice = Number(hall.hallType.minPricePerTable)
        if (tablePrice < minPrice)
          throw new AppError(
            `Đơn giá bàn ${vnd(tablePrice)} thấp hơn mức tối thiểu ${vnd(minPrice)} của loại sảnh ${hall.hallType.name}`
          )
        const estimate = tablePrice * input.tableCount + serviceTotalOf(serviceLines)
        if (input.depositAmount > estimate)
          throw new AppError(`Tiền đặt cọc không được vượt tổng tiền dự kiến ${vnd(estimate)}`)

        return tx.booking.create({
          data: {
            ...fields,
            hallName: hall.name,
            hallTypeName: hall.hallType.name,
            shiftName: shift.name,
            shiftTime: shift.time,
            eventDate: date,
            bookedAt: toDate(today),
            createdById: user.id,
            tablePrice,
            dishes: { create: dishLines },
            services: { create: serviceLines }
          },
          select: { id: true }
        })
      },
      { isolationLevel: 'ReadCommitted' }
    )
  )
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
    include: { invoice: { select: { id: true } } },
    orderBy: [{ eventDate: 'desc' }, { id: 'desc' }],
    take: SEARCH_LIMIT
  })
  return rows.map((row) => ({
    id: row.id,
    groomName: row.groomName,
    brideName: row.brideName,
    phone: row.phone,
    hallName: row.hallName,
    eventDate: toIso(row.eventDate),
    shiftName: row.shiftName,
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
      createdBy: { select: { fullName: true } },
      dishes: { orderBy: { dishId: 'asc' } },
      services: { orderBy: { serviceId: 'asc' } },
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
    shiftName: row.shiftName,
    shiftTime: row.shiftTime,
    hallName: row.hallName,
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
      name: line.dishName,
      unitPrice: Number(line.unitPrice),
      note: line.note
    })),
    services: row.services.map((line) => ({
      serviceId: line.serviceId,
      name: line.serviceName,
      quantity: line.quantity,
      unitPrice: Number(line.unitPrice)
    }))
  }
}
