// Schema Zod dùng chung cho giao diện và main process. Main process luôn kiểm tra lại mọi dữ liệu nhận qua IPC.
import { z } from 'zod'
import { shiftRange } from './shifts'

/** Đơn giá tối đa 1 tỷ: 100 món x 10.000 bàn vẫn nằm trong số nguyên an toàn của JavaScript. */
const MAX_PRICE = 1_000_000_000
const MAX_DEPOSIT = 100_000_000_000

const text = (label: string, max = 100) =>
  z.string().trim().min(1, `${label} không được để trống`).max(max, `${label} tối đa ${max} ký tự`)
const note = z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự').default('')
const money = (label: string, max = MAX_PRICE) =>
  z
    .number({ error: `${label} phải là số` })
    .int(`${label} phải là số nguyên`)
    .min(0, `${label} không được âm`)
    .max(max, `${label} quá lớn`)
const count = (label: string, min: number) =>
  z
    .number({ error: `${label} phải là số` })
    .int(`${label} phải là số nguyên`)
    .min(min, `${label} phải từ ${min} trở lên`)
    .max(10_000, `${label} quá lớn`)
const isoDate = z.iso.date('Ngày không hợp lệ')

export const id = z.number({ error: 'Chưa chọn dữ liệu' }).int().positive('Chưa chọn dữ liệu')
export const idInput = z.object({ id })
export const empty = z.undefined()

export const loginInput = z.object({
  username: text('Tên đăng nhập', 50),
  password: z.string().min(1, 'Mật khẩu không được để trống').max(200)
})
export const changePasswordInput = z.object({
  currentPassword: z.string().min(1, 'Nhập mật khẩu hiện tại').max(200),
  newPassword: z.string().min(8, 'Mật khẩu mới tối thiểu 8 ký tự').max(200)
})

export const hallInput = z.object({
  id: id.optional(),
  name: text('Tên sảnh'),
  hallTypeId: id,
  maxTables: count('Số bàn tối đa', 1),
  note
})
export const hallTypeInput = z.object({
  id: id.optional(),
  name: text('Tên loại sảnh', 50),
  minPricePerTable: money('Giá bàn tối thiểu')
})
export const shiftInput = z.object({
  id: id.optional(),
  name: text('Tên ca', 50),
  time: text('Giờ', 50).refine(
    (time) => shiftRange(time) !== null,
    'Nhập giờ dạng HH:mm - HH:mm, giờ kết thúc phải sau giờ bắt đầu trong cùng ngày'
  )
})
export const dishInput = z.object({
  id: id.optional(),
  name: text('Tên món ăn', 150),
  unitPrice: money('Đơn giá'),
  note
})
export const serviceInput = z.object({
  id: id.optional(),
  name: text('Tên dịch vụ', 150),
  unitPrice: money('Đơn giá')
})
export const regulationInput = z.object({
  penaltyEnabled: z.boolean(),
  penaltyRate: z
    .number({ error: 'Tỷ lệ phạt phải là số' })
    .min(0, 'Tỷ lệ phạt không được âm')
    .max(100, 'Tỷ lệ phạt tối đa 100%')
    .multipleOf(0.01, 'Tỷ lệ phạt tối đa hai chữ số thập phân')
})

export const availabilityInput = z.object({ eventDate: isoDate, shiftId: id })

const unique = (key: 'dishId' | 'serviceId') => (rows: Record<string, unknown>[]) =>
  new Set(rows.map((row) => row[key])).size === rows.length

const confirmedItem = z.object({ name: text('Tên', 150), unitPrice: money('Đơn giá') })

export const bookingInput = z.object({
  groomName: text('Tên chú rể'),
  brideName: text('Tên cô dâu'),
  phone: z
    .string()
    .trim()
    .regex(/^(0|\+84)\d{9,10}$/, 'Số điện thoại không hợp lệ'),
  eventDate: isoDate,
  shiftId: id,
  hallId: id,
  confirmedSlot: z.object({ hallName: text('Tên sảnh'), shiftName: text('Tên ca', 50), shiftTime: text('Giờ', 50) }),
  tableCount: count('Số lượng bàn', 1),
  spareTables: count('Số bàn dự trữ', 0),
  depositAmount: money('Tiền đặt cọc', MAX_DEPOSIT),
  note,
  dishes: z
    .array(z.object({ dishId: id, note, confirmed: confirmedItem }))
    .min(1, 'Chọn ít nhất một món ăn')
    .max(100)
    .refine(unique('dishId'), 'Món ăn bị trùng'),
  services: z
    .array(z.object({ serviceId: id, quantity: count('Số lượng dịch vụ', 1), confirmed: confirmedItem }))
    .max(100)
    .refine(unique('serviceId'), 'Dịch vụ bị trùng')
})

export const bookingFilter = z.object({
  /** Tìm trong tên cô dâu, chú rể và số điện thoại. */
  keyword: z.string().trim().max(100).default(''),
  fromDate: isoDate.optional(),
  toDate: isoDate.optional(),
  hallId: id.optional(),
  shiftId: id.optional(),
  unpaidOnly: z.boolean().default(false)
})

export const invoiceInput = z.object({ bookingId: id, paidAt: isoDate })
export const invoiceCreateInput = invoiceInput.extend({ confirmedRegulation: regulationInput })
export const reportInput = z.object({
  month: z.number({ error: 'Tháng không hợp lệ' }).int().min(1, 'Tháng không hợp lệ').max(12, 'Tháng không hợp lệ'),
  year: z.number({ error: 'Năm không hợp lệ' }).int().min(2000, 'Năm không hợp lệ').max(2100, 'Năm không hợp lệ')
})

export const connectionInput = z.object({
  host: text('Địa chỉ máy chủ', 255),
  port: z.number().int().min(1).max(65535),
  database: text('Tên CSDL', 63),
  user: text('Tài khoản CSDL', 63),
  password: z.string().max(200)
})
