// Đăng nhập, đăng xuất và đổi mật khẩu (CR-01).
import { AppError } from '../../lib/errors'
import type { Db } from '../../lib/db'
import { hashPassword, verifyPassword } from '../../lib/password'
import type { Context, Session, SessionUser } from '../../lib/route'

const MAX_FAILURES = 5
const LOCK_MS = 60_000

/** Đếm số lần sai theo tên đăng nhập, lưu trong bộ nhớ của ứng dụng. */
const failures = new Map<string, { count: number; lockedUntil: number }>()

/** Kiểm tra tài khoản và mở phiên. Sai 5 lần liên tiếp thì khóa tên đăng nhập đó 1 phút. */
export async function login(
  db: Db,
  session: Session,
  input: { username: string; password: string }
): Promise<SessionUser> {
  const failure = failures.get(input.username) ?? { count: 0, lockedUntil: 0 }
  if (failure.lockedUntil > Date.now()) throw new AppError('Sai quá nhiều lần, hãy thử lại sau 1 phút')

  const user = await db.user.findUnique({ where: { username: input.username } })
  if (!user || !user.isActive || !(await verifyPassword(input.password, user.passwordHash))) {
    const count = failure.count + 1
    failures.set(
      input.username,
      count >= MAX_FAILURES ? { count: 0, lockedUntil: Date.now() + LOCK_MS } : { count, lockedUntil: 0 }
    )
    throw new AppError('Tên đăng nhập hoặc mật khẩu không đúng')
  }
  failures.delete(input.username)
  session.user = { id: user.id, username: user.username, fullName: user.fullName, role: user.role }
  return session.user
}

/** Đổi mật khẩu của chính người đang đăng nhập. */
export async function changePassword(
  { db, user }: Context,
  input: { currentPassword: string; newPassword: string }
): Promise<void> {
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id } })
  if (!(await verifyPassword(input.currentPassword, row.passwordHash)))
    throw new AppError('Mật khẩu hiện tại không đúng')
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(input.newPassword) } })
}
