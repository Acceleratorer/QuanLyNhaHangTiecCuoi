// F06: bật hoặc tắt phạt trả trễ và tỷ lệ phạt (QĐ4, QĐ6).
import type { z } from 'zod'
import type { regulationInput } from '../../../shared/schemas'
import type { Context } from '../../lib/route'

/** Quy định hiện hành. */
export async function getRegulation({ db }: Context) {
  const row = await db.regulation.findUniqueOrThrow({ where: { id: 1 } })
  return { penaltyEnabled: row.penaltyEnabled, penaltyRate: Number(row.penaltyRate) }
}

/** Áp dụng cho hóa đơn lập sau thời điểm lưu; hóa đơn cũ giữ nguyên. */
export async function saveRegulation({ db }: Context, data: z.output<typeof regulationInput>) {
  await db.regulation.update({ where: { id: 1 }, data })
}
