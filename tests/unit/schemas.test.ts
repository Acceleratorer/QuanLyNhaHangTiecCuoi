// Kiểm thử đơn vị cho schema đầu vào: lớp tương đương và giá trị biên.
import { describe, expect, it } from 'vitest'
import {
  bookingInput,
  changePasswordInput,
  dishInput,
  hallInput,
  regulationInput,
  reportInput
} from '../../src/shared/schemas'

const booking = {
  groomName: 'Nguyễn Văn An',
  brideName: 'Trần Thị Bình',
  phone: '0901234567',
  eventDate: '2026-12-20',
  shiftId: 1,
  confirmedSlot: { hallName: 'Hướng Dương', shiftName: 'Trưa', shiftTime: '10:00 - 14:00' },
  hallId: 1,
  tableCount: 10,
  spareTables: 0,
  depositAmount: 0,
  dishes: [{ dishId: 1, confirmed: { name: 'Món thử', unitPrice: 1_000_000 } }],
  services: []
}
const accepts = (change: object) => bookingInput.safeParse({ ...booking, ...change }).success

describe('Phiếu đặt tiệc (BM2)', () => {
  it('TC-U-13 phiếu hợp lệ được chuẩn hóa khoảng trắng và ghi chú', () => {
    const result = bookingInput.parse({ ...booking, groomName: '  Nguyễn Văn An ' })
    expect(result.groomName).toBe('Nguyễn Văn An')
    expect(result.note).toBe('')
  })

  it.each([
    ['tên chú rể trống', { groomName: '   ' }],
    ['tên cô dâu 101 ký tự', { brideName: 'a'.repeat(101) }],
    ['điện thoại có chữ', { phone: '09012abc67' }],
    ['điện thoại 9 số', { phone: '090123456' }],
    ['ngày không tồn tại', { eventDate: '2026-02-30' }],
    ['0 bàn', { tableCount: 0 }],
    ['số bàn lẻ', { tableCount: 1.5 }],
    ['số bàn NaN', { tableCount: Number.NaN }],
    ['bàn dự trữ âm', { spareTables: -1 }],
    ['cọc âm', { depositAmount: -1 }],
    ['chưa chọn món', { dishes: [] }],
    ['thiếu giá đã xem', { dishes: [{ dishId: 1 }] }],
    ['món trùng', { dishes: [...booking.dishes, ...booking.dishes] }],
    ['số lượng dịch vụ 0', { services: [{ serviceId: 1, quantity: 0, confirmed: { name: 'MC', unitPrice: 500_000 } }] }]
  ])('TC-U-14 từ chối: %s', (_name, change) => {
    expect(accepts(change)).toBe(false)
  })

  it.each([
    ['1 bàn', { tableCount: 1 }],
    ['tên 100 ký tự', { groomName: 'a'.repeat(100) }],
    ['điện thoại +84', { phone: '+84901234567' }],
    ['cọc 0 đồng', { depositAmount: 0 }]
  ])('TC-U-15 chấp nhận giá trị biên: %s', (_name, change) => {
    expect(accepts(change)).toBe(true)
  })

  it('TC-U-16 tổng tiền lớn nhất nhập được vẫn là số nguyên chính xác', () => {
    const highestPrice = (() => {
      let [low, high] = [0, Number.MAX_SAFE_INTEGER]
      while (low < high) {
        const middle = low + Math.ceil((high - low) / 2)
        if (dishInput.safeParse({ name: 'Món', unitPrice: middle }).success) low = middle
        else high = middle - 1
      }
      return low
    })()
    // Tối đa 100 món cho 10.000 bàn cộng 100 dịch vụ, mỗi dịch vụ số lượng 10.000.
    expect(highestPrice * 100 * 10_000 * 2).toBeLessThanOrEqual(Number.MAX_SAFE_INTEGER)
  })
})

describe('Quy định, sảnh, báo cáo, mật khẩu', () => {
  it.each([
    [-0.01, false],
    [0, true],
    [1.25, true],
    [100, true],
    [100.01, false],
    [1.005, false]
  ])('TC-U-17 tỷ lệ phạt %d%%', (penaltyRate, expected) => {
    expect(regulationInput.safeParse({ penaltyEnabled: true, penaltyRate }).success).toBe(expected)
  })

  it.each([
    [0, false],
    [1, true],
    [12, true],
    [13, false]
  ])('TC-U-18 tháng báo cáo %i', (month, expected) => {
    expect(reportInput.safeParse({ month, year: 2026 }).success).toBe(expected)
  })

  it.each([
    [0, false],
    [1, true]
  ])('TC-U-19 sức chứa sảnh %i bàn', (maxTables, expected) => {
    expect(hallInput.safeParse({ name: 'Sảnh', hallTypeId: 1, maxTables }).success).toBe(expected)
  })

  it.each([
    ['1234567', false],
    ['12345678', true]
  ])('TC-U-20 độ dài mật khẩu mới "%s"', (newPassword, expected) => {
    expect(changePasswordInput.safeParse({ currentPassword: 'x', newPassword }).success).toBe(expected)
  })
})
