// F06: danh mục loại sảnh, ca, món ăn, dịch vụ. Thay đổi không ảnh hưởng phiếu đã lập vì phiếu giữ giá riêng.
import type { z } from 'zod'
import type { dishInput, hallTypeInput, serviceInput, shiftInput } from '../../../shared/schemas'
import { overlaps } from '../../../shared/shifts'
import { AppError, dbErrorCode, rejectDuplicate } from '../../lib/errors'
import type { Context } from '../../lib/route'

/** Xóa hẳn khi chưa phát sinh dữ liệu; đã được dùng thì chỉ ngừng sử dụng để giữ chứng từ cũ. */
export async function removeOrDeactivate(
  remove: () => Promise<unknown>,
  deactivate: () => Promise<unknown>
): Promise<{ deactivated: boolean }> {
  try {
    await remove()
    return { deactivated: false }
  } catch (error) {
    if (dbErrorCode(error) !== 'P2003') throw error
    await deactivate()
    return { deactivated: true }
  }
}

/** Thêm mục mới; nếu tên trùng với mục đã ngừng sử dụng thì dùng lại mục đó với thông tin mới. */
export async function restoreOrCreate(
  restore: () => Promise<{ count: number }>,
  create: () => Promise<unknown>
): Promise<unknown> {
  const { count } = await restore()
  return count > 0 ? undefined : create()
}

const active = { where: { isActive: true }, orderBy: { name: 'asc' } } as const

export const listHallTypes = async ({ db }: Context) =>
  (await db.hallType.findMany(active)).map((row) => ({ ...row, minPricePerTable: Number(row.minPricePerTable) }))

export async function saveHallType({ db }: Context, { id, ...data }: z.output<typeof hallTypeInput>) {
  await rejectDuplicate(`Đã có loại sảnh "${data.name}"`, () =>
    id
      ? db.hallType.update({ where: { id }, data })
      : restoreOrCreate(
          () =>
            db.hallType.updateMany({ where: { name: data.name, isActive: false }, data: { ...data, isActive: true } }),
          () => db.hallType.create({ data })
        )
  )
}

export const removeHallType = ({ db }: Context, id: number) =>
  db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM hall_types WHERE id = ${id} FOR UPDATE`
    if (await tx.hall.count({ where: { hallTypeId: id, isActive: true } }))
      throw new AppError('Hãy chuyển các sảnh đang sử dụng sang loại khác trước khi ngừng loại sảnh')
    if (await tx.hall.count({ where: { hallTypeId: id } })) {
      await tx.hallType.update({ where: { id }, data: { isActive: false } })
      return { deactivated: true }
    }
    await tx.hallType.delete({ where: { id } })
    return { deactivated: false }
  })

export const listShifts = ({ db }: Context) => db.shift.findMany({ where: { isActive: true }, orderBy: { id: 'asc' } })

export async function saveShift({ db }: Context, { id, ...data }: z.output<typeof shiftInput>) {
  await rejectDuplicate(`Đã có ca "${data.name}"`, () =>
    db.$transaction(async (tx) => {
      // Hai máy thêm ca mới phải thấy kết quả của nhau, kể cả khi danh mục đang trống.
      await tx.$executeRaw`LOCK TABLE shifts IN SHARE ROW EXCLUSIVE MODE`
      const shifts = await tx.shift.findMany({ where: { isActive: true } })
      const conflict = shifts.find((shift) => shift.id !== id && overlaps(shift.time, data.time))
      if (conflict) throw new AppError(`Giờ ca trùng hoặc giao với ca ${conflict.name} (${conflict.time})`)
      if (id) return tx.shift.update({ where: { id }, data })
      return restoreOrCreate(
        () => tx.shift.updateMany({ where: { name: data.name, isActive: false }, data: { ...data, isActive: true } }),
        () => tx.shift.create({ data })
      )
    })
  )
}

export const removeShift = ({ db }: Context, id: number) =>
  removeOrDeactivate(
    () => db.shift.delete({ where: { id } }),
    () => db.shift.update({ where: { id }, data: { isActive: false } })
  )

export const listDishes = async ({ db }: Context) =>
  (await db.dish.findMany(active)).map((row) => ({ ...row, unitPrice: Number(row.unitPrice) }))

export async function saveDish({ db }: Context, { id, ...data }: z.output<typeof dishInput>) {
  await rejectDuplicate(`Đã có món "${data.name}"`, () =>
    id
      ? db.dish.update({ where: { id }, data })
      : restoreOrCreate(
          () => db.dish.updateMany({ where: { name: data.name, isActive: false }, data: { ...data, isActive: true } }),
          () => db.dish.create({ data })
        )
  )
}

export const removeDish = ({ db }: Context, id: number) =>
  removeOrDeactivate(
    () => db.dish.delete({ where: { id } }),
    () => db.dish.update({ where: { id }, data: { isActive: false } })
  )

export const listServices = async ({ db }: Context) =>
  (await db.service.findMany(active)).map((row) => ({ ...row, unitPrice: Number(row.unitPrice) }))

export async function saveService({ db }: Context, { id, ...data }: z.output<typeof serviceInput>) {
  await rejectDuplicate(`Đã có dịch vụ "${data.name}"`, () =>
    id
      ? db.service.update({ where: { id }, data })
      : restoreOrCreate(
          () =>
            db.service.updateMany({ where: { name: data.name, isActive: false }, data: { ...data, isActive: true } }),
          () => db.service.create({ data })
        )
  )
}

export const removeService = ({ db }: Context, id: number) =>
  removeOrDeactivate(
    () => db.service.delete({ where: { id } }),
    () => db.service.update({ where: { id }, data: { isActive: false } })
  )
