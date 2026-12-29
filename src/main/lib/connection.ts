// Lưu và đọc chuỗi kết nối CSDL. Bản cài đặt mã hóa bằng safeStorage (DPAPI trên Windows).
// Biến môi trường DATABASE_URL được ưu tiên để phát triển và kiểm thử.
import { app, safeStorage } from 'electron'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { z } from 'zod'
import type { connectionInput } from '../../shared/schemas'

const configPath = () => join(app.getPath('userData'), 'connection.bin')

/** Chuỗi kết nối hiện dùng, hoặc null khi máy chưa được cấu hình. */
export function readConnection(): string | null {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL
  if (!existsSync(configPath())) return null
  try {
    return safeStorage.decryptString(readFileSync(configPath()))
  } catch {
    // File hỏng hoặc chép từ máy khác: yêu cầu nhập lại.
    return null
  }
}

export function saveConnection(url: string): void {
  writeFileSync(configPath(), safeStorage.encryptString(url))
}

export function buildUrl(input: z.output<typeof connectionInput>): string {
  const auth = `${encodeURIComponent(input.user)}:${encodeURIComponent(input.password)}`
  return `postgresql://${auth}@${input.host}:${input.port}/${encodeURIComponent(input.database)}`
}
