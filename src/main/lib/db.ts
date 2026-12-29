// Khởi tạo Prisma Client với driver pg và các hàm đổi kiểu ngày giữa CSDL và giao diện.
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

export type Db = PrismaClient

/** Tạo kết nối; hết 5 giây mà chưa nối được thì báo lỗi thay vì treo giao diện. */
export function createDb(connectionString: string): Db {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5000, max: 5 })
  })
}

/** YYYY-MM-DD thành giá trị cột DATE. */
export const toDate = (iso: string): Date => new Date(`${iso}T00:00:00Z`)

/** Giá trị cột DATE thành YYYY-MM-DD. */
export const toIso = (date: Date): string => date.toISOString().slice(0, 10)
