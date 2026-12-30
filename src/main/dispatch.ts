// Cửa vào duy nhất của nghiệp vụ: kiểm tra đăng nhập, quyền, dữ liệu rồi mới gọi service.
// Không phụ thuộc Electron nên kiểm thử tích hợp gọi trực tiếp được.
import { z } from 'zod'
import type { Channel, Result } from '../shared/api'
import { todayInVietnam } from '../shared/rules'
import { loginInput } from '../shared/schemas'
import type { Db } from './lib/db'
import { AppError, dbErrorCode } from './lib/errors'
import type { Route, Session } from './lib/route'
import { login } from './modules/auth/auth.service'
import { routes } from './routes'

/** Ghi lỗi kỹ thuật cho người vận hành; giao diện chỉ nhận thông báo chung. */
export type LogError = (channel: string, error: unknown) => void

/** Mã Prisma và driver khi không tới được máy chủ, hết giờ chờ hoặc bị máy chủ cắt kết nối (57P01-57P03, lớp 08). */
const CONNECTION_ERROR = /\b(P1001|P1002|P1008|P1017|P2024|57P0[123]|08\d{3}|ECONNREFUSED|ECONNRESET|ETIMEDOUT)\b/

function isConnectionError(error: unknown): boolean {
  const meta = typeof error === 'object' && error !== null && 'meta' in error ? JSON.stringify(error.meta) : ''
  return CONNECTION_ERROR.test(`${dbErrorCode(error)} ${meta} ${error instanceof Error ? error.message : ''}`)
}

/** Tạo bộ xử lý gắn với một CSDL và một phiên đăng nhập. */
export function createDispatcher(db: Db, session: Session, logError: LogError, today = todayInVietnam) {
  return async (channel: string, input: unknown): Promise<Result<unknown>> => {
    try {
      if (channel === 'auth:login') return { ok: true, data: await login(db, session, loginInput.parse(input)) }

      if (!Object.hasOwn(routes, channel)) throw new AppError('Chức năng không tồn tại')
      const route = routes[channel as Exclude<Channel, 'auth:login'>] as unknown as Route<z.ZodType, unknown>
      if (!session.user) throw new AppError('Bạn chưa đăng nhập')
      if (!route.roles.includes(session.user.role)) throw new AppError('Bạn không có quyền dùng chức năng này')

      const data = await route.run({ db, user: session.user, today: today() }, route.input.parse(input), session)
      return { ok: true, data }
    } catch (error) {
      if (error instanceof z.ZodError) return { ok: false, error: error.issues[0]?.message ?? 'Dữ liệu không hợp lệ' }
      if (error instanceof AppError) return { ok: false, error: error.message }
      logError(channel, error)
      return {
        ok: false,
        error: isConnectionError(error)
          ? 'Mất kết nối cơ sở dữ liệu, hãy kiểm tra mạng rồi thử lại'
          : 'Có lỗi hệ thống, hãy thử lại hoặc báo quản trị'
      }
    }
  }
}
