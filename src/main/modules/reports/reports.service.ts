// F05: báo cáo doanh số tháng (BM5). Doanh thu ghi nhận theo ngày thanh toán, không gồm tiền phạt.
import type { z } from 'zod'
import { summarizeMonth } from '../../../shared/rules'
import type { reportInput } from '../../../shared/schemas'
import { toDate, toIso } from '../../lib/db'
import type { Context } from '../../lib/route'

/** Tổng hợp từ hóa đơn rồi lưu bản chụp vào monthly_reports; phiếu và hóa đơn gốc không bị sửa. */
export async function monthlyReport({ db }: Context, { month, year }: z.output<typeof reportInput>) {
  const start = toDate(`${year}-${String(month).padStart(2, '0')}-01`)
  const end = new Date(Date.UTC(year, month, 1))
  const invoices = await db.invoice.findMany({
    where: { paidAt: { gte: start, lt: end } },
    select: { paidAt: true, total: true }
  })
  const summary = summarizeMonth(invoices.map((row) => ({ paidAt: toIso(row.paidAt), total: Number(row.total) })))

  await db.$transaction(async (tx) => {
    const report = await tx.monthlyReport.upsert({
      where: { month_year: { month, year } },
      create: { month, year, totalRevenue: summary.totalRevenue },
      update: { totalRevenue: summary.totalRevenue }
    })
    await tx.monthlyReportDetail.deleteMany({ where: { reportId: report.id } })
    await tx.monthlyReportDetail.createMany({ data: summary.days.map((day) => ({ reportId: report.id, ...day })) })
  })
  return { month, year, ...summary }
}
