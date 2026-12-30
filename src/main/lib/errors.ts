// Lỗi nghiệp vụ hiển thị được cho người dùng và hàm đổi lỗi CSDL sang thông báo tiếng Việt.

/** Lỗi có thông điệp an toàn để hiện trên giao diện. */
export class AppError extends Error {}

/** Mã lỗi Prisma (P2002: trùng unique, P2003: vướng khóa ngoại, P2025: không tìm thấy). */
export function dbErrorCode(error: unknown): string | undefined {
  return typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : undefined
}

/** Chạy thao tác ghi, đổi lỗi trùng dữ liệu thành thông báo nghiệp vụ. */
export async function rejectDuplicate<T>(message: string, action: () => Promise<T>): Promise<T> {
  try {
    return await action()
  } catch (error) {
    if (dbErrorCode(error) === 'P2002') throw new AppError(message)
    if (dbErrorCode(error) === 'P2025') throw new AppError('Dữ liệu không còn tồn tại, hãy tải lại danh sách')
    throw error
  }
}
