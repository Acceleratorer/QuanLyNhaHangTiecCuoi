// F01: danh sách sảnh (BM1), thêm, sửa, bớt sảnh và tra sảnh trống theo ngày, ca.
import type { z } from 'zod'
import type { availabilityInput, hallInput } from '../../../shared/schemas'
import { toDate } from '../../lib/db'
import { AppError, rejectDuplicate } from '../../lib/errors'
import type { Context } from '../../lib/route'
import { removeOrDeactivate, restoreOrCreate } from '../catalog/catalog.service'

/** Danh sách sảnh đang dùng; giá bàn tối thiểu lấy theo loại sảnh (QĐ1). */
export async function listHalls({ db }: Context) {
  const halls = await db.hall.findMany({
    where: { isActive: true },
    include: { hallType: true },
    orderBy: { name: 'asc' }
  })
  return halls.map(({ hallType, ...hall }) => ({
    ...hall,
    hallTypeName: hallType.name,
    minPricePerTable: Number(hallType.minPricePerTable)
  }))
}

/** Thêm sảnh khi không có id, ngược lại cập nhật. */
export async function saveHall({ db }: Context, { id, ...data }: z.output<typeof hallInput>) {
  const type = await db.hallType.findFirst({ where: { id: data.hallTypeId, isActive: true } })
  if (!type) throw new AppError('Loại sảnh không còn được sử dụng')
  await rejectDuplicate(`Đã có sảnh tên "${data.name}"`, () =>
    id
      ? db.hall.update({ where: { id }, data })
      : restoreOrCreate(
          () => db.hall.updateMany({ where: { name: data.name, isActive: false }, data: { ...data, isActive: true } }),
          () => db.hall.create({ data })
        )
  )
}

/** Sảnh đã có tiệc thì chỉ ngừng sử dụng, chưa có tiệc thì xóa hẳn. */
export const removeHall = ({ db }: Context, id: number) =>
  removeOrDeactivate(
    () => db.hall.delete({ where: { id } }),
    () => db.hall.update({ where: { id }, data: { isActive: false } })
  )

/** Tình trạng từng sảnh trong một ngày và ca (QĐ2). */
export async function hallAvailability(ctx: Context, input: z.output<typeof availabilityInput>) {
  const booked = await ctx.db.booking.findMany({
    where: { eventDate: toDate(input.eventDate), shiftId: input.shiftId },
    select: { hallId: true }
  })
  const bookedIds = new Set(booked.map((booking) => booking.hallId))
  return (await listHalls(ctx)).map((hall) => ({ ...hall, available: !bookedIds.has(hall.id) }))
}
