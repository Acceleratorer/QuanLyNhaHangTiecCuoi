// Khai báo một kênh IPC: vai trò được gọi, schema đầu vào và hàm xử lý.
import type { z } from 'zod'
import type { Role } from '../generated/prisma/client'
import type { Db } from './db'

export interface SessionUser {
  id: number
  username: string
  fullName: string
  role: Role
}

/** Ngữ cảnh của một lời gọi. `today` tách riêng để kiểm thử được các tình huống theo ngày. */
export interface Context {
  db: Db
  user: SessionUser
  today: string
}

/** Phiên đăng nhập của cửa sổ ứng dụng; chỉ main process ghi được. */
export interface Session {
  user: SessionUser | null
}

export interface Route<S extends z.ZodType, O> {
  roles: readonly Role[]
  input: S
  run: (ctx: Context, input: z.output<S>, session: Session) => Promise<O>
}

export const ALL_ROLES = ['RECEPTIONIST', 'CASHIER', 'MANAGER'] as const satisfies readonly Role[]

/** Giữ nguyên kiểu của schema và kết quả để giao diện suy ra kiểu của từng kênh. */
export const route = <S extends z.ZodType, O>(definition: Route<S, O>): Route<S, O> => definition
