// Định dạng tiền, ngày và mã chứng từ theo cách viết tiếng Việt.

/** 1250000 thành "1.250.000 ₫". */
export const vnd = (value: number): string => `${value.toLocaleString('vi-VN')} ₫`

/** 2026-12-29 thành 29/12/2026. */
export const viDate = (iso: string): string => iso.split('-').reverse().join('/')

export const bookingCode = (id: number): string => `PDT${String(id).padStart(5, '0')}`
export const invoiceCode = (id: number): string => `HD${String(id).padStart(5, '0')}`

export const ROLE_LABEL = {
  RECEPTIONIST: 'Nhân viên tiếp nhận',
  CASHIER: 'Nhân viên thanh toán',
  MANAGER: 'Quản lý'
} as const
