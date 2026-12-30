// Kiểm thử đơn vị cho quy tắc nghiệp vụ thuần. Mã TC khớp với docs/05-kiem-thu/test-cases.md.
import { describe, expect, it } from 'vitest'
import {
  calculateInvoice,
  daysLate,
  fitsHall,
  serviceTotalOf,
  summarizeMonth,
  tablePriceOf,
  todayInVietnam
} from '../../src/shared/rules'

const base = {
  tableCount: 10,
  tablePrice: 1_000_000,
  services: [{ quantity: 2, unitPrice: 500_000 }],
  depositAmount: 1_000_000,
  eventDate: '2026-12-20',
  paidAt: '2026-12-20',
  penaltyEnabled: true,
  penaltyRate: 1
}

describe('Ngày tháng', () => {
  it('TC-U-01 ngày Việt Nam đổi lúc 17:00 UTC', () => {
    expect(todayInVietnam(new Date('2026-12-28T16:59:59Z'))).toBe('2026-12-28')
    expect(todayInVietnam(new Date('2026-12-28T17:00:00Z'))).toBe('2026-12-29')
  })

  it.each([
    ['trả trước 1 ngày', '2026-12-19', 0],
    ['trả đúng ngày', '2026-12-20', 0],
    ['trễ 1 ngày', '2026-12-21', 1],
    ['trễ qua năm mới', '2027-01-02', 13]
  ])('TC-U-02 số ngày trễ: %s', (_name, paidAt, expected) => {
    expect(daysLate('2026-12-20', paidAt)).toBe(expected)
  })

  it('TC-U-03 số ngày trễ qua 29/02 năm nhuận', () => {
    expect(daysLate('2028-02-28', '2028-03-01')).toBe(2)
  })
})

describe('Giá bàn và sức chứa', () => {
  it('TC-U-04 đơn giá bàn là tổng giá các món, dịch vụ nhân số lượng', () => {
    expect(tablePriceOf([])).toBe(0)
    expect(tablePriceOf([{ unitPrice: 300_000 }, { unitPrice: 700_000 }])).toBe(1_000_000)
    expect(
      serviceTotalOf([
        { quantity: 2, unitPrice: 500_000 },
        { quantity: 1, unitPrice: 1 }
      ])
    ).toBe(1_000_001)
  })

  it.each([
    [17, 2, true],
    [18, 2, true],
    [18, 3, false],
    [21, 0, false]
  ])('TC-U-05 sức chứa 20 bàn: đặt %i, dự trữ %i', (tables, spare, expected) => {
    expect(fitsHall(tables, spare, 20)).toBe(expected)
  })
})

// Các đường cơ sở của calculateInvoice và daysLate trong đồ thị dòng (hộp trắng).
describe('Tính hóa đơn (QĐ4)', () => {
  it('TC-U-06 trả đúng hạn: không phạt', () => {
    expect(calculateInvoice(base)).toEqual({
      tableTotal: 10_000_000,
      serviceTotal: 1_000_000,
      total: 11_000_000,
      daysLate: 0,
      penalty: 0,
      remainingAmount: 10_000_000
    })
  })

  it('TC-U-07 trễ 3 ngày, 1%/ngày: phạt tính trên tổng hóa đơn', () => {
    const result = calculateInvoice({ ...base, paidAt: '2026-12-23' })
    expect(result.penalty).toBe(330_000)
    expect(result.remainingAmount).toBe(10_330_000)
    expect(result.total).toBe(11_000_000)
  })

  it('TC-U-08 trễ nhưng quy định phạt đang tắt', () => {
    const result = calculateInvoice({ ...base, paidAt: '2026-12-23', penaltyEnabled: false })
    expect(result).toMatchObject({ daysLate: 3, penalty: 0, remainingAmount: 10_000_000 })
  })

  it('TC-U-09 đã cọc đủ: trả trễ vẫn chịu phạt trên tổng hóa đơn', () => {
    const result = calculateInvoice({ ...base, paidAt: '2026-12-23', depositAmount: 11_000_000 })
    expect(result).toMatchObject({ penalty: 330_000, remainingAmount: 330_000 })
  })

  it('TC-U-10 tiền phạt làm tròn đến đồng', () => {
    const late = { ...base, services: [], tableCount: 1, depositAmount: 0, paidAt: '2026-12-21' }
    expect(calculateInvoice({ ...late, tablePrice: 1_000_049 }).penalty).toBe(10_000)
    expect(calculateInvoice({ ...late, tablePrice: 1_000_050 }).penalty).toBe(10_001)
  })
})

describe('Báo cáo tháng (BM5)', () => {
  it('TC-U-11 gộp theo ngày, sắp tăng dần và tính tỷ lệ', () => {
    const report = summarizeMonth([
      { paidAt: '2026-12-20', total: 100 },
      { paidAt: '2026-12-05', total: 200 },
      { paidAt: '2026-12-20', total: 300 }
    ])
    expect(report.totalRevenue).toBe(600)
    expect(report.days).toEqual([
      { day: 5, bookingCount: 1, revenue: 200, revenueRatio: 33.33 },
      { day: 20, bookingCount: 2, revenue: 400, revenueRatio: 66.67 }
    ])
  })

  it('TC-U-12 tháng trống và tháng có doanh thu 0 không chia cho 0', () => {
    expect(summarizeMonth([])).toEqual({ totalRevenue: 0, days: [] })
    expect(summarizeMonth([{ paidAt: '2026-12-05', total: 0 }]).days[0]?.revenueRatio).toBe(0)
  })
})
