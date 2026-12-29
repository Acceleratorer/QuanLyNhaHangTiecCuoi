// F04: tính, lưu và xem hóa đơn thanh toán (BM4) theo QĐ4.
import type { z } from 'zod'
import { calculateInvoice, daysLate } from '../../../shared/rules'
import type { invoiceCreateInput, invoiceInput } from '../../../shared/schemas'
import { toDate, toIso } from '../../lib/db'
import { AppError, rejectDuplicate } from '../../lib/errors'
import type { Context } from '../../lib/route'
import { getBooking } from '../bookings/bookings.service'
import { getRegulation } from '../regulations/regulations.service'

/** Tính hóa đơn để xem trước. Dùng giá dịch vụ đã ghi trên phiếu, không lấy giá hiện tại. */
export async function previewInvoice(ctx: Context, input: z.output<typeof invoiceInput>) {
  const [booking, regulation] = await Promise.all([getBooking(ctx, input.bookingId), getRegulation(ctx)])
  if (booking.invoiceId) throw new AppError('Tiệc này đã có hóa đơn')
  if (input.paidAt > ctx.today) throw new AppError('Ngày thanh toán không được sau hôm nay')
  if (input.paidAt < booking.bookedAt) throw new AppError('Ngày thanh toán không được trước ngày đặt tiệc')
  const amounts = calculateInvoice({ ...booking, ...regulation, paidAt: input.paidAt })
  return { booking, ...regulation, paidAt: input.paidAt, ...amounts }
}

/** Lập hóa đơn. Số tiền luôn được tính lại ở đây, không nhận từ giao diện. */
export async function createInvoice(ctx: Context, input: z.output<typeof invoiceCreateInput>) {
  const { booking } = await previewInvoice(ctx, input)
  const invoice = await rejectDuplicate('Tiệc này đã có hóa đơn', () =>
    ctx.db.$transaction(async (tx) => {
      // Khóa quy định đến khi lưu xong, tránh thay đổi giữa xác nhận và ghi hóa đơn.
      await tx.$queryRaw`SELECT id FROM regulations WHERE id = 1 FOR SHARE`
      const current = await tx.regulation.findUniqueOrThrow({ where: { id: 1 } })
      const regulation = { penaltyEnabled: current.penaltyEnabled, penaltyRate: Number(current.penaltyRate) }
      if (
        regulation.penaltyEnabled !== input.confirmedRegulation.penaltyEnabled ||
        regulation.penaltyRate !== input.confirmedRegulation.penaltyRate
      )
        throw new AppError('Quy định phạt đã thay đổi, hãy xem và xác nhận lại hóa đơn')
      const amounts = calculateInvoice({ ...booking, ...regulation, paidAt: input.paidAt })
      return tx.invoice.create({
        data: {
          bookingId: booking.id,
          paidAt: toDate(input.paidAt),
          tableCount: booking.tableCount,
          tablePrice: booking.tablePrice,
          depositAmount: booking.depositAmount,
          tableTotal: amounts.tableTotal,
          serviceTotal: amounts.serviceTotal,
          total: amounts.total,
          penalty: amounts.penalty,
          remainingAmount: amounts.remainingAmount,
          details: {
            create: booking.services.map((line) => ({
              serviceId: line.serviceId,
              serviceName: line.name,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
              amount: line.quantity * line.unitPrice
            }))
          }
        }
      })
    })
  )
  return { id: invoice.id }
}

/** Xem hóa đơn đã lưu, không tính lại theo quy định mới. */
export async function getInvoice({ db }: Context, id: number) {
  const row = await db.invoice.findUnique({
    where: { id },
    include: { details: { orderBy: { serviceId: 'asc' } }, booking: { include: { hall: true, shift: true } } }
  })
  if (!row) throw new AppError('Không tìm thấy hóa đơn')
  const eventDate = toIso(row.booking.eventDate)
  const paidAt = toIso(row.paidAt)
  return {
    id: row.id,
    bookingId: row.bookingId,
    groomName: row.booking.groomName,
    brideName: row.booking.brideName,
    phone: row.booking.phone,
    hallName: row.booking.hall.name,
    shiftName: row.booking.shift.name,
    eventDate,
    paidAt,
    daysLate: daysLate(eventDate, paidAt),
    tableCount: row.tableCount,
    tablePrice: Number(row.tablePrice),
    tableTotal: Number(row.tableTotal),
    serviceTotal: Number(row.serviceTotal),
    total: Number(row.total),
    depositAmount: Number(row.depositAmount),
    penalty: Number(row.penalty),
    remainingAmount: Number(row.remainingAmount),
    details: row.details.map((line) => ({
      serviceId: line.serviceId,
      serviceName: line.serviceName,
      quantity: line.quantity,
      unitPrice: Number(line.unitPrice),
      amount: Number(line.amount)
    }))
  }
}
