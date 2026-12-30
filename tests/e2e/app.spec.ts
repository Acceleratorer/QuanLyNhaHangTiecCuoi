// Kịch bản chấp nhận theo từng vai trò, chạy trên bản build. Ảnh chụp trong docs/images là minh chứng thực thi.
import { _electron, expect, test, type ElectronApplication, type Page } from '@playwright/test'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { todayInVietnam } from '../../src/shared/rules'

let app: ElectronApplication
let page: Page
let profile: string

/** Mở ứng dụng với hồ sơ người dùng tạm. databaseUrl rỗng giống máy trạm vừa cài xong. */
async function open(databaseUrl: string, reuse?: string): Promise<void> {
  profile = reuse ?? mkdtempSync(join(tmpdir(), 'tiec-cuoi-'))
  const { ELECTRON_RUN_AS_NODE: _ignored, ...env } = process.env
  const args = ['.', `--user-data-dir=${profile}`]
  // Runner Linux của CI không cấu hình được chrome-sandbox.
  if (process.env.CI && process.platform === 'linux') args.push('--no-sandbox')
  app = await _electron.launch({ args, env: { ...env, DATABASE_URL: databaseUrl } as Record<string, string> })
  page = await app.firstWindow()
}

const shot = (name: string) => page.screenshot({ path: `docs/images/${name}.png` })

async function login(username: string): Promise<void> {
  await page.getByLabel('Tên đăng nhập').fill(username)
  const passwords: Record<string, string | undefined> = {
    tiepnhan: process.env.SEED_PASSWORD_RECEPTION,
    thanhtoan: process.env.SEED_PASSWORD_CASHIER,
    quanly: process.env.SEED_PASSWORD_MANAGER
  }
  await page.getByLabel('Mật khẩu').fill(passwords[username]!)
  await page.getByRole('button', { name: 'Đăng nhập' }).click()
  await expect(page.getByRole('heading', { name: 'Trang chủ' })).toBeVisible()
}

/** Thay hộp thoại lưu file của hệ điều hành, thứ Playwright không điều khiển được. */
async function saveDialogReturns(filePath: string): Promise<void> {
  await app.evaluate(({ dialog }, path) => {
    dialog.showSaveDialog = () => Promise.resolve({ canceled: false, filePath: path })
  }, filePath)
}

const addDays = (iso: string, days: number) => new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10)

test.afterEach(async () => {
  await app.close()
  rmSync(profile, { recursive: true, force: true })
})

test('TC-E-01 máy mới cài: nhập kết nối CSDL, mở lại không hỏi nữa', async () => {
  await open('')
  await expect(page.getByRole('heading', { name: 'Kết nối cơ sở dữ liệu' })).toBeVisible()
  const target = new URL(process.env.E2E_DATABASE_URL!)
  await page.getByLabel('Địa chỉ máy chủ').fill(target.hostname)
  await page.getByLabel('Cổng').fill('1')
  await page.getByLabel('Tên CSDL').fill(target.pathname.slice(1))
  await page.getByLabel('Tài khoản CSDL').fill(target.username)
  await page.getByLabel('Mật khẩu CSDL').fill(decodeURIComponent(target.password))
  await page.getByRole('button', { name: 'Kết nối' }).click()
  await expect(page.getByRole('alert')).toContainText('Không kết nối được')
  await shot('01-ket-noi-csdl')
  await page.getByLabel('Cổng').fill(target.port)
  await page.getByRole('button', { name: 'Kết nối' }).click()
  await expect(page.getByLabel('Tên đăng nhập')).toBeVisible()
  await shot('02-dang-nhap')
  // Runner Linux không có kho khóa nên ứng dụng không lưu gì; phần còn lại kiểm trên Windows, hệ điều hành đích.
  if (process.platform === 'linux') {
    expect(existsSync(join(profile, 'connection.bin'))).toBe(false)
    return
  }
  // Chuỗi kết nối trên đĩa phải được mã hóa.
  const saved = readFileSync(join(profile, 'connection.bin')).toString('latin1')
  expect(saved).not.toContain('postgresql://')
  await app.close()
  await open('', profile)
  await expect(page.getByLabel('Tên đăng nhập')).toBeVisible()
})

test('TC-E-02 đăng nhập sai báo lỗi, tiếp nhận không thấy chức năng của quản lý', async () => {
  await open(process.env.E2E_DATABASE_URL!)
  await page.getByLabel('Tên đăng nhập').fill('tiepnhan')
  await page.getByLabel('Mật khẩu').fill('sai-mat-khau')
  await page.getByRole('button', { name: 'Đăng nhập' }).click()
  await expect(page.getByRole('alert')).toHaveText('Tên đăng nhập hoặc mật khẩu không đúng')
  await login('tiepnhan')
  await expect(page.getByRole('link', { name: /Phan Gia Phúc/ })).toBeVisible()
  await expect(page.getByText('Còn trống').first()).toBeVisible()
  await shot('03-trang-chu')
  await expect(page.getByRole('link', { name: 'Nhận đặt tiệc' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Thay đổi quy định' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Báo cáo tháng' })).toHaveCount(0)
})

test('TC-E-03 tiếp nhận thêm sảnh, nhận đặt tiệc và bị chặn khi trùng lịch', async () => {
  await open(process.env.E2E_DATABASE_URL!)
  await login('tiepnhan')
  await page.getByRole('link', { name: 'Danh sách sảnh' }).click()
  await page.getByRole('button', { name: 'Thêm sảnh' }).click()
  await page.getByLabel('Tên sảnh').fill('Thiên Nga')
  await page.getByLabel('Loại sảnh').selectOption({ label: 'Loại A' })
  await page.getByLabel('Số bàn tối đa').fill('30')
  await page.getByRole('button', { name: 'Lưu sảnh' }).click()
  await expect(page.getByRole('cell', { name: 'Thiên Nga', exact: true })).toBeVisible()
  await shot('04-danh-sach-sanh')

  const eventDate = addDays(todayInVietnam(), 30)
  const fill = async () => {
    await page.getByRole('link', { name: 'Nhận đặt tiệc' }).click()
    await page.getByLabel('Tên chú rể').fill('Nguyễn Hoàng Nam')
    await page.getByLabel('Tên cô dâu').fill('Lê Thu Thảo')
    await page.getByLabel('Điện thoại').fill('0912345678')
    await page.getByLabel('Ngày tổ chức').fill(eventDate)
    await page.getByRole('combobox', { name: /^Ca/ }).selectOption({ index: 2 })
  }
  await fill()
  const hall = page.getByRole('combobox', { name: /^Sảnh/ })
  await hall.selectOption({ label: 'Thiên Nga - loại A, 30 bàn' })
  await page.getByLabel('Số lượng bàn').fill('20')
  await page.getByLabel('Số bàn dự trữ').fill('2')
  await page.getByLabel('Tiền đặt cọc').fill('10000000')

  // Lọc không dấu, chọn món chưa đủ mức tối thiểu thì phải có cảnh báo.
  await page.getByLabel('Lọc món ăn').fill('tom su hap')
  await page.getByRole('checkbox', { name: /Tôm sú hấp nước dừa/ }).check()
  await expect(page.getByText(/chưa đạt mức tối thiểu/)).toBeVisible()
  await page.getByLabel('Lọc món ăn').fill('')
  for (const dish of ['Gỏi ngó sen tôm thịt', 'Súp cua gà xé', 'Gà nướng mật ong', 'Lẩu thái hải sản'])
    await page.getByRole('checkbox', { name: new RegExp(dish) }).check()
  await expect(page.getByText(/chưa đạt mức tối thiểu/)).toHaveCount(0)
  await page.getByRole('checkbox', { name: /MC dẫn chương trình/ }).check()
  await shot('05-nhan-dat-tiec')
  await page.getByRole('button', { name: 'Lưu phiếu' }).click()
  await expect(page.getByRole('status')).toHaveText('Đã lưu phiếu đặt tiệc')
  // (260 + 140 + 120 + 240 + 320) nghìn x 20 bàn + 2.500.000 đồng MC.
  await expect(page.getByText('24.100.000 ₫')).toBeVisible()
  await shot('06-chi-tiet-phieu')

  await fill()
  await expect(hall.locator('option', { hasText: 'Thiên Nga' })).toHaveText(/đã đặt/)
  await expect(hall.locator('option', { hasText: 'Thiên Nga' })).toBeDisabled()
})

test('TC-E-04 thu ngân tra cứu, lập hóa đơn trễ hạn và lưu PDF', async () => {
  await open(process.env.E2E_DATABASE_URL!)
  await login('thanhtoan')
  await page.getByRole('link', { name: 'Tra cứu tiệc' }).click()
  await page.getByLabel('Tên hoặc điện thoại').fill('phan gia')
  await page.getByRole('button', { name: 'Tìm kiếm' }).click()
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('button', { name: 'Xóa lọc' }).click()
  await expect(page.getByRole('cell', { name: 'Hồ Trung Tín' })).toBeVisible()
  await shot('07-tra-cuu')

  // Tiệc mẫu của Phan Gia Phúc đã tổ chức 4 ngày trước và chưa thanh toán.
  await page.getByRole('link', { name: 'Lập hóa đơn' }).click()
  const row = page.getByRole('row', { name: /Phan Gia Phúc/ })
  await row.getByRole('link').click()
  await expect(page.getByText('Tiền phạt (trễ 4 ngày)')).toBeVisible()
  const money = async (id: string) => Number((await page.getByTestId(id).innerText()).replace(/\D/g, ''))
  const total = await money('total')
  expect(await money('penalty')).toBe(Math.round(total * 0.04))
  expect(await money('remaining')).toBe(total - 10_000_000 + (await money('penalty')))
  await page.getByRole('button', { name: 'Lưu hóa đơn' }).click()
  await expect(page.getByRole('status')).toHaveText('Đã lập hóa đơn')
  await shot('08-hoa-don')

  const file = join(profile, 'hoa-don.pdf')
  await saveDialogReturns(file)
  await page.getByRole('button', { name: 'Lưu PDF' }).click()
  await expect
    .poll(() => {
      try {
        return readFileSync(file).subarray(0, 4).toString()
      } catch {
        return ''
      }
    })
    .toBe('%PDF')
})

test('TC-E-05 quản lý đổi quy định, lập báo cáo và xuất CSV', async () => {
  await open(process.env.E2E_DATABASE_URL!)
  await login('quanly')
  await page.getByRole('link', { name: 'Thay đổi quy định' }).click()
  await page.getByRole('button', { name: 'Phạt trả trễ' }).click()
  await page.getByLabel('Tỷ lệ phạt mỗi ngày (%)').fill('1.5')
  await page.getByRole('button', { name: 'Lưu quy định' }).click()
  await expect(page.getByRole('status')).toHaveText('Đã lưu quy định phạt')
  await page.getByRole('button', { name: 'Ca', exact: true }).click()
  await page.getByRole('button', { name: 'Thêm ca' }).click()
  await page.getByLabel('Tên ca').fill('Sáng')
  await page.getByLabel('Giờ').fill('07:00 - 10:00')
  await page.getByRole('button', { name: 'Lưu ca' }).click()
  await expect(page.getByRole('cell', { name: 'Sáng', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Loại sảnh' }).click()
  await shot('09-quy-dinh')

  await page.getByRole('link', { name: 'Báo cáo tháng' }).click()
  await expect(page.getByTestId('revenue')).not.toHaveText('0 ₫')
  await shot('10-bao-cao')
  const file = join(profile, 'bao-cao.csv')
  await saveDialogReturns(file)
  await page.getByRole('button', { name: 'Xuất CSV' }).click()
  await expect
    .poll(() => {
      try {
        return readFileSync(file, 'utf8')
      } catch {
        return ''
      }
    })
    .toMatch(/^\uFEFF"STT","Ngày"/)
  // Excel vùng Mỹ đọc 08/12 thành 12 tháng 8, nên ngày trong CSV phải theo dạng năm-tháng-ngày.
  const days = readFileSync(file, 'utf8').split('\r\n').slice(1, -1)
  expect(days.length).toBeGreaterThan(0)
  for (const line of days) expect(line).toMatch(/^\d+,"\d{4}-\d{2}-\d{2}",/)
})

test('TC-E-06 trang giao diện không có quyền Node và không mở được cửa sổ ngoài', async () => {
  await open(process.env.E2E_DATABASE_URL!)
  await login('tiepnhan')
  const exposed = await page.evaluate(() => ({
    node: 'require' in globalThis || 'process' in globalThis,
    bridge: Object.keys(window.api).sort(),
    popup: window.open('https://example.com') !== null
  }))
  expect(exposed).toEqual({
    node: false,
    bridge: ['call', 'dbConfigure', 'dbStatus', 'saveCsv', 'savePdf'],
    popup: false
  })
  // Gọi thẳng kênh của quản lý từ giao diện vẫn bị main process từ chối.
  const denied = await page.evaluate(() => window.api.call('reports:monthly', { month: 12, year: 2026 }))
  expect(denied).toEqual({ ok: false, error: 'Bạn không có quyền dùng chức năng này' })
})

test('TC-E-07 xem lại giá đã đổi và xác nhận lần nữa mà không phải nhập lại phiếu', async () => {
  await open(process.env.E2E_DATABASE_URL!)
  await login('quanly')
  await page.getByRole('link', { name: 'Nhận đặt tiệc' }).click()
  await page.getByLabel('Tên chú rể').fill('Trần Hoài Nam')
  await page.getByLabel('Tên cô dâu').fill('Lê Mai Chi')
  await page.getByLabel('Điện thoại').fill('0912345678')
  await page.getByLabel('Ngày tổ chức').fill(addDays(todayInVietnam(), 42))
  await page.getByRole('combobox', { name: /^Ca/ }).selectOption({ index: 1 })
  await page.getByRole('combobox', { name: /^Sảnh/ }).selectOption({ label: 'Hướng Dương - loại A, 20 bàn' })
  await page.getByRole('checkbox', { name: /Tôm hùm nướng bơ tỏi/ }).check()
  await page.getByRole('checkbox', { name: /Tôm sú hấp nước dừa/ }).check()
  await page.getByLabel('Ghi chú món Tôm sú hấp nước dừa').fill('Ít muối')
  await page.getByRole('checkbox', { name: /MC dẫn chương trình/ }).check()
  await page.getByLabel('Số lượng MC dẫn chương trình').fill('2')
  await expect(page.getByText('16.100.000 ₫')).toBeVisible()

  // Thay đổi qua IPC khi biểu mẫu đang mở và vẫn hiển thị đơn giá cũ.
  const list = await page.evaluate(() => window.api.call('services:list', undefined))
  if (!list.ok) throw new Error(list.error)
  const mc = list.data.find((item) => item.name === 'MC dẫn chương trình')!
  const price = (unitPrice: number) =>
    page.evaluate((item) => window.api.call('services:save', item), { ...mc, unitPrice })
  try {
    expect((await price(3_000_000)).ok).toBe(true)
    const save = page.getByRole('button', { name: 'Lưu phiếu' })
    await save.click()
    await expect(page.getByRole('alert')).toContainText('đã thay đổi')
    await expect(page.getByText('17.100.000 ₫')).toBeVisible()
    await expect(page.getByLabel('Ghi chú món Tôm sú hấp nước dừa')).toHaveValue('Ít muối')
    await expect(page.getByLabel('Số lượng MC dẫn chương trình')).toHaveValue('2')
    await save.click()
    await expect(page.getByRole('status')).toHaveText('Đã lưu phiếu đặt tiệc')
    await expect(page.getByText('17.100.000 ₫')).toBeVisible()
  } finally {
    expect((await price(mc.unitPrice)).ok).toBe(true)
  }
})

test('TC-E-08 lập lại cùng tháng sau khi thu thêm hóa đơn cập nhật cả doanh thu và CSV', async () => {
  await open(process.env.E2E_DATABASE_URL!)
  await login('quanly')
  await page.getByRole('link', { name: 'Báo cáo tháng' }).click()
  const revenue = page.getByTestId('revenue')
  const before = Number((await revenue.innerText()).replace(/\D/g, ''))
  const amount = await page.evaluate(async (paidAt) => {
    const rows = await window.api.call('bookings:search', { keyword: 'Hồ Trung Tín', unpaidOnly: true })
    if (!rows.ok) throw new Error(rows.error)
    const invoice = { bookingId: rows.data[0]!.id, paidAt }
    const preview = await window.api.call('invoices:preview', invoice)
    if (!preview.ok) throw new Error(preview.error)
    const { penaltyEnabled, penaltyRate, total } = preview.data
    const result = await window.api.call('invoices:create', {
      ...invoice,
      confirmedRegulation: { penaltyEnabled, penaltyRate }
    })
    if (!result.ok) throw new Error(result.error)
    return total
  }, todayInVietnam())
  expect(amount).toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Lập báo cáo' }).click()
  const after = before + amount
  await expect(revenue).toHaveText(`${after.toLocaleString('vi-VN')} ₫`)
  const file = join(profile, 'bao-cao-moi.csv')
  await saveDialogReturns(file)
  await page.getByRole('button', { name: 'Xuất CSV' }).click()
  await expect.poll(() => existsSync(file) && readFileSync(file, 'utf8').split('\r\n').at(-1)).toContain(String(after))
})
