// Database_ERD.sql là thiết kế CSDL của nhóm theo ERD. Test chạy script này trong một schema tạm
// để bảo đảm script dùng được và cho cùng kết quả với ứng dụng.
import { readFileSync } from 'node:fs'
import { Client } from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { calculateInvoice } from '../../src/shared/rules'

const client = new Client({ connectionString: process.env.TEST_DATABASE_URL })

beforeAll(async () => {
  await client.connect()
  await client.query('DROP SCHEMA IF EXISTS erd_check CASCADE; CREATE SCHEMA erd_check; SET search_path = erd_check')
  await client.query(readFileSync('docs/03-thiet-ke/Database_ERD.sql', 'utf8'))
  await client.query(`
    INSERT INTO LoaiSanh (TenLoaiSanh, DonGiaBanToiThieu) VALUES ('A', 1000000);
    INSERT INTO Ca (TenCa, Gio) VALUES ('Trưa', '10:00');
    INSERT INTO Sanh (TenSanh, MaLoaiSanh, SoLuongBanToiDa) VALUES ('Hướng Dương', 1, 20);
    INSERT INTO DichVu (TenDichVu, DonGia) VALUES ('MC', 500000)`)
})
afterAll(async () => {
  await client.query('DROP SCHEMA erd_check CASCADE')
  await client.end()
})

/** Thêm một tiệc 10 bàn, mặc định hợp lệ; trả về mã tiệc. */
async function addBooking(change: { date?: string; tables?: number; price?: number } = {}): Promise<number> {
  const { rows } = await client.query(
    `INSERT INTO TiecCuoi (TenChuRe, TenCoDau, DienThoai, Ngay, MaCa, MaSanh, TienDatCoc, SoLuongBan, SoBanDuTru, DonGiaBan)
     VALUES ('An', 'Bình', '0901234567', $1, 1, 1, 1000000, $2, 2, $3) RETURNING MaTiec AS id`,
    [change.date ?? '2026-12-20', change.tables ?? 10, change.price ?? 1_000_000]
  )
  return rows[0].id
}

describe('Script thiết kế CSDL', () => {
  it('TC-D-01 hóa đơn trễ 3 ngày: tiền phạt và còn lại bằng kết quả của ứng dụng', async () => {
    const booking = await addBooking()
    const { rows } = await client.query(
      `INSERT INTO HoaDon (MaTiec, TenChuRe, TenCoDau, NgayThanhToan, SoLuongBan, DonGiaBan, TongTienDichVu, TienDatCoc, TienPhat)
       VALUES ($1, 'An', 'Bình', '2026-12-23', 10, 1000000, 1000000, 1000000, 0)
       RETURNING TongTienHoaDon AS total, TienPhat AS penalty, ConLai AS remaining`,
      [booking]
    )
    const app = calculateInvoice({
      tableCount: 10,
      tablePrice: 1_000_000,
      services: [{ quantity: 2, unitPrice: 500_000 }],
      depositAmount: 1_000_000,
      eventDate: '2026-12-20',
      paidAt: '2026-12-23',
      penaltyEnabled: true,
      penaltyRate: 1
    })
    expect({
      total: Number(rows[0].total),
      penalty: Number(rows[0].penalty),
      remaining: Number(rows[0].remaining)
    }).toEqual({ total: app.total, penalty: app.penalty, remaining: app.remainingAmount })
  })

  it('TC-D-02 trigger và ràng buộc chặn vượt sức chứa, giá thấp và trùng lịch', async () => {
    await expect(addBooking({ date: '2026-12-21', tables: 19 })).rejects.toThrow(/vượt sức chứa/)
    await expect(addBooking({ date: '2026-12-21', price: 999_999 })).rejects.toThrow(/thấp hơn mức tối thiểu/)
    await addBooking({ date: '2026-12-22' })
    await expect(addBooking({ date: '2026-12-22' })).rejects.toThrow(/duplicate key/)
  })

  it('TC-D-03 chi tiết hóa đơn lấy giá dịch vụ lúc đặt tiệc (QĐ4)', async () => {
    const booking = await addBooking({ date: '2026-12-24' })
    await client.query('INSERT INTO CTDatDichVu VALUES ($1, 1, 2, 500000)', [booking])
    await client.query('UPDATE DichVu SET DonGia = 900000')
    const invoice = await client.query(
      `INSERT INTO HoaDon (MaTiec, TenChuRe, TenCoDau, NgayThanhToan, SoLuongBan, DonGiaBan, TongTienDichVu, TienDatCoc, TienPhat)
       VALUES ($1, 'An', 'Bình', '2026-12-24', 10, 1000000, 1000000, 1000000, 0) RETURNING MaHoaDon AS id`,
      [booking]
    )
    const { rows } = await client.query(
      `INSERT INTO CTHD (MaHoaDon, MaDichVu, TenDichVu, SoLuong, DonGia) VALUES ($1, 1, 'MC', 2, 900000)
       RETURNING DonGia AS price, ThanhTien AS amount`,
      [invoice.rows[0].id]
    )
    expect(Number(rows[0].price)).toBe(500_000)
    expect(Number(rows[0].amount)).toBe(1_000_000)
  })
})
