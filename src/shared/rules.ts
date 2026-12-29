// Quy tắc nghiệp vụ thuần (QĐ1, QĐ2, QĐ4, BM4, BM5), không phụ thuộc CSDL hay Electron.
// Giao diện dùng để hiển thị trước, main process dùng để quyết định.

const DAY_MS = 86_400_000

/** Ngày hiện tại dạng YYYY-MM-DD theo giờ Việt Nam. */
export function todayInVietnam(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now)
}

/** Số ngày dương lịch từ ngày tiệc đến ngày thanh toán; trả sớm hoặc đúng hạn là 0. */
export function daysLate(eventDate: string, paidAt: string): number {
  return Math.max(0, Math.round((Date.parse(paidAt) - Date.parse(eventDate)) / DAY_MS))
}

/** Đơn giá một bàn = tổng giá các món đã chọn cho một bàn. */
export function tablePriceOf(dishes: { unitPrice: number }[]): number {
  return dishes.reduce((sum, dish) => sum + dish.unitPrice, 0)
}

/** Tổng thành tiền các dòng dịch vụ. */
export function serviceTotalOf(lines: { quantity: number; unitPrice: number }[]): number {
  return lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0)
}

/** Bàn đặt cộng bàn dự trữ không được vượt sức chứa của sảnh. */
export function fitsHall(tableCount: number, spareTables: number, maxTables: number): boolean {
  return tableCount + spareTables <= maxTables
}

export interface InvoiceInput {
  tableCount: number
  tablePrice: number
  services: { quantity: number; unitPrice: number }[]
  depositAmount: number
  eventDate: string
  paidAt: string
  penaltyEnabled: boolean
  /** Phần trăm mỗi ngày, ví dụ 1 nghĩa là 1%/ngày. */
  penaltyRate: number
}

export interface InvoiceAmounts {
  tableTotal: number
  serviceTotal: number
  total: number
  daysLate: number
  penalty: number
  remainingAmount: number
}

/** Tính BM4. Phạt = (tổng hóa đơn - cọc) x tỷ lệ x số ngày trễ, không cộng dồn, làm tròn đến đồng. */
export function calculateInvoice(input: InvoiceInput): InvoiceAmounts {
  const tableTotal = input.tableCount * input.tablePrice
  const serviceTotal = serviceTotalOf(input.services)
  const total = tableTotal + serviceTotal
  const late = daysLate(input.eventDate, input.paidAt)
  const unpaid = Math.max(0, total - input.depositAmount)
  const penalty = input.penaltyEnabled ? Math.round((unpaid * input.penaltyRate * late) / 100) : 0
  return {
    tableTotal,
    serviceTotal,
    total,
    daysLate: late,
    penalty,
    remainingAmount: total - input.depositAmount + penalty
  }
}

export interface ReportDay {
  day: number
  bookingCount: number
  revenue: number
  /** Phần trăm trên tổng doanh thu tháng, hai chữ số thập phân. */
  revenueRatio: number
}

/** Gộp hóa đơn theo ngày thanh toán thành các dòng BM5. Tháng không có doanh thu có tỷ lệ 0. */
export function summarizeMonth(invoices: { paidAt: string; total: number }[]): {
  totalRevenue: number
  days: ReportDay[]
} {
  const totalRevenue = invoices.reduce((sum, invoice) => sum + invoice.total, 0)
  const byDay = new Map<number, { bookingCount: number; revenue: number }>()
  for (const invoice of invoices) {
    const day = Number(invoice.paidAt.slice(8, 10))
    const row = byDay.get(day) ?? { bookingCount: 0, revenue: 0 }
    row.bookingCount += 1
    row.revenue += invoice.total
    byDay.set(day, row)
  }
  const days = [...byDay.entries()]
    .sort(([a], [b]) => a - b)
    .map(([day, row]) => ({
      day,
      ...row,
      revenueRatio: totalRevenue === 0 ? 0 : Math.round((row.revenue / totalRevenue) * 10_000) / 100
    }))
  return { totalRevenue, days }
}
