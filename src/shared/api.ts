// Kiểu dữ liệu của cầu nối IPC giữa giao diện và main process, suy ra từ bảng kênh.
import type { z } from 'zod'
import type { SessionUser } from '../main/lib/route'
import type { Routes } from '../main/routes'
import type { connectionInput, loginInput } from './schemas'

export type Result<T> = { ok: true; data: T } | { ok: false; error: string }

export type Channel = keyof Routes | 'auth:login'
export type Input<C extends Channel> = C extends keyof Routes ? z.input<Routes[C]['input']> : z.input<typeof loginInput>
export type Output<C extends Channel> = C extends keyof Routes ? Awaited<ReturnType<Routes[C]['run']>> : SessionUser

export type { SessionUser }

/** API mà preload đưa vào window.api. */
export interface Bridge {
  call<C extends Channel>(channel: C, input: Input<C>): Promise<Result<Output<C>>>
  /** Kiểm tra kết nối CSDL khi mở ứng dụng. */
  dbStatus(): Promise<Result<null>>
  /** Thử và lưu thông tin kết nối CSDL. */
  dbConfigure(input: z.input<typeof connectionInput>): Promise<Result<null>>
  /** Lưu trang đang xem thành PDF A4; trả về đường dẫn hoặc null khi người dùng hủy. */
  savePdf(name: string): Promise<Result<string | null>>
  /** Lưu bảng thành CSV mở được bằng Excel. */
  saveCsv(name: string, rows: (string | number)[][]): Promise<Result<string | null>>
}
