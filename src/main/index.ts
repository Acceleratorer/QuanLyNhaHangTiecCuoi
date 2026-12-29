// Điểm khởi động main process: tạo cửa sổ, nối CSDL và đăng ký các kênh IPC.
import { app, BrowserWindow, dialog, ipcMain, type IpcMainInvokeEvent } from 'electron'
import { appendFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { z } from 'zod'
import type { Result } from '../shared/api'
import { connectionInput } from '../shared/schemas'
import { createDispatcher } from './dispatch'
import { buildUrl, readConnection, saveConnection } from './lib/connection'
import { createDb, type Db } from './lib/db'
import type { Session } from './lib/route'

// Ngày tháng và thông báo của ô nhập hiển thị theo tiếng Việt.
app.commandLine.appendSwitch('lang', 'vi')

const session: Session = { user: null }
let db: Db | null = null
let dispatch: ReturnType<typeof createDispatcher> | null = null

const pageUrl = process.env.ELECTRON_RENDERER_URL ?? pathToFileURL(join(__dirname, '../renderer/index.html')).href

/** Ghi lỗi kỹ thuật vào logs/main.log của ứng dụng, không ghi dữ liệu người dùng nhập. */
function logError(channel: string, error: unknown): void {
  const detail = error instanceof Error ? (error.stack ?? error.message) : String(error)
  try {
    appendFileSync(join(app.getPath('logs'), 'main.log'), `${new Date().toISOString()} [${channel}] ${detail}\n`)
  } catch {
    // Không ghi được log thì không được làm hỏng thao tác của người dùng.
  }
}

/** Thử kết nối mới; chỉ thay kết nối đang dùng khi CSDL trả lời và đã có bảng. */
async function connect(url: string): Promise<void> {
  const next = createDb(url)
  try {
    await next.regulation.findUniqueOrThrow({ where: { id: 1 } })
  } catch (error) {
    await next.$disconnect()
    throw error
  }
  await db?.$disconnect()
  db = next
  session.user = null
  dispatch = createDispatcher(next, session, logError)
}

const fail = (error: string): Result<never> => ({ ok: false, error })

/** Đăng ký kênh IPC, từ chối lời gọi không đến từ trang của ứng dụng. */
function handle<A extends unknown[]>(
  channel: string,
  run: (event: IpcMainInvokeEvent, ...args: A) => Promise<Result<unknown>>
): void {
  ipcMain.handle(channel, async (event, ...args) => {
    if (!event.senderFrame?.url.startsWith(pageUrl)) return fail('Nguồn gọi không hợp lệ')
    try {
      return await run(event, ...(args as A))
    } catch (error) {
      logError(channel, error)
      return fail('Có lỗi hệ thống, hãy thử lại hoặc báo quản trị')
    }
  })
}

/** Hỏi nơi lưu rồi ghi file; trả về null khi người dùng hủy. */
async function saveFile(
  event: IpcMainInvokeEvent,
  name: unknown,
  extension: string,
  content: () => Promise<string | Uint8Array>
): Promise<Result<string | null>> {
  if (!session.user) return fail('Bạn chưa đăng nhập')
  const safeName = z
    .string()
    .max(100)
    .parse(name)
    .replace(/[^\p{L}\p{N}_-]+/gu, '-')
  const window = BrowserWindow.fromWebContents(event.sender)!
  const { filePath } = await dialog.showSaveDialog(window, {
    defaultPath: join(app.getPath('documents'), `${safeName}.${extension}`),
    filters: [{ name: extension.toUpperCase(), extensions: [extension] }]
  })
  if (!filePath) return { ok: true, data: null }
  await writeFile(filePath, await content())
  return { ok: true, data: filePath }
}

/** Một ô CSV; chặn công thức vì Excel sẽ chạy ô bắt đầu bằng =, +, -, @. */
function csvCell(value: string | number): string {
  if (typeof value === 'number') return String(value)
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${text.replaceAll('"', '""')}"`
}

function registerIpc(): void {
  handle('api', async (_event, channel: unknown, input: unknown) =>
    dispatch ? dispatch(String(channel), input) : fail('Chưa kết nối cơ sở dữ liệu')
  )

  handle('db:status', async () => {
    if (db) return { ok: true, data: null }
    const url = readConnection()
    if (!url) return fail('Máy này chưa được cấu hình cơ sở dữ liệu')
    try {
      await connect(url)
      return { ok: true, data: null }
    } catch (error) {
      logError('db:status', error)
      return fail('Không kết nối được cơ sở dữ liệu')
    }
  })

  handle('db:configure', async (_event, input: unknown) => {
    // Đang làm việc thì không cho đổi máy chủ từ giao diện.
    if (session.user) return fail('Hãy đăng xuất trước khi đổi kết nối')
    const parsed = connectionInput.safeParse(input)
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'Thông tin kết nối không hợp lệ')
    const url = buildUrl(parsed.data)
    try {
      await connect(url)
    } catch (error) {
      logError('db:configure', error)
      return fail('Không kết nối được. Kiểm tra địa chỉ, cổng, tài khoản và chắc chắn đã chạy migration')
    }
    try {
      saveConnection(url)
    } catch (error) {
      // Máy không có kho khóa hệ điều hành: vẫn làm việc được, lần mở sau hỏi lại thay vì lưu mật khẩu dạng rõ.
      logError('db:configure', error)
    }
    return { ok: true, data: null }
  })

  handle('file:pdf', (event, name: unknown) =>
    saveFile(event, name, 'pdf', () => event.sender.printToPDF({ pageSize: 'A4', printBackground: true }))
  )

  handle('file:csv', (event, name: unknown, rows: unknown) => {
    const table = z
      .array(z.array(z.union([z.string(), z.number()])).max(50))
      .max(10_000)
      .parse(rows)
    // BOM để Excel nhận đúng tiếng Việt.
    return saveFile(event, name, 'csv', async () => `\uFEFF${table.map((r) => r.map(csvCell).join(',')).join('\r\n')}`)
  })
}

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  })
  window.once('ready-to-show', () => window.show())
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(pageUrl)) event.preventDefault()
  })
  void window.loadURL(pageUrl)
}

void app.whenReady().then(() => {
  registerIpc()
  createWindow()
})

app.on('window-all-closed', () => app.quit())
