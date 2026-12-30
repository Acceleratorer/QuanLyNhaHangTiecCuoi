# Thiết kế dữ liệu

[Mục lục tài liệu](../README.md) · [Bảng truy vết](../truy-vet.md)

Nguồn: [`Database_ERD.pdf`](../nop-bai/Database_ERD.pdf) và script [`Database_ERD.sql`](Database_ERD.sql). Lược đồ đang chạy là [`prisma/schema.prisma`](../../prisma/schema.prisma) và [migration](../../prisma/migrations). Nếu tài liệu này và migration khác nhau thì migration đúng.

## 1. ERD đã nộp, viết lại dạng văn bản

```text
LoaiSanh(MaLoaiSanh PK, TenLoaiSanh, DonGiaBanToiThieu)
Sanh(MaSanh PK, TenSanh, MaLoaiSanh FK, SoLuongBanToiDa, GhiChu)
Ca(MaCa PK, TenCa, Gio)
MonAn(MaMonAn PK, TenMonAn, DonGia, GhiChu)
DichVu(MaDichVu PK, TenDichVu, DonGia)
QuyDinh(MaQuyDinh PK, SuDungPhat, TyLePhat)
TiecCuoi(MaTiec PK, TenChuRe, TenCoDau, DienThoai, Ngay, MaCa FK, MaSanh FK,
         TienDatCoc, SoLuongBan, SoBanDuTru, DonGiaBan)
CTDatMonAn((MaTiec FK, MaMonAn FK) PK, DonGia, GhiChu)
CTDatDichVu((MaTiec FK, MaDichVu FK) PK, SoLuong, DonGia)
HoaDon(MaHoaDon PK, MaTiec FK, TenChuRe, TenCoDau, NgayThanhToan, SoLuongBan, DonGiaBan,
       TongTienBan, TongTienDichVu, TongTienHoaDon, TienDatCoc, TienPhat, ConLai)
CTHD((MaHoaDon FK, MaDichVu FK) PK, TenDichVu, SoLuong, DonGia, ThanhTien)
BaoCaoDoanhSo(MaBaoCao PK, Thang, TongDoanhThu)
CTBaoCaoDoanhSo((MaBaoCao FK, Ngay) PK, SoLuongTiecCuoi, DoanhThu, TiLe)
```

## 2. Lược đồ đang dùng

```mermaid
erDiagram
    hall_types ||--o{ halls : "phân loại"
    halls ||--o{ bookings : "tổ chức tại"
    shifts ||--o{ bookings : "vào ca"
    users ||--o{ bookings : "lập phiếu"
    bookings ||--|{ booking_dishes : "gồm"
    dishes ||--o{ booking_dishes : "được chọn"
    bookings ||--o{ booking_services : "gồm"
    services ||--o{ booking_services : "được dùng"
    bookings ||--o| invoices : "thanh toán"
    invoices ||--o{ invoice_details : "gồm"
    services ||--o{ invoice_details : "tính tiền"
    monthly_reports ||--o{ monthly_report_details : "gồm"
    bookings {
        int id PK
        int hall_id FK
        int shift_id FK
        text hall_name
        text hall_type_name
        text shift_name
        text shift_time
        date event_date
        date booked_at
        text groom_name
        text bride_name
        text phone
        int table_count
        int spare_tables
        bigint table_price
        bigint deposit_amount
        int created_by FK
    }
    invoices {
        int id PK
        int booking_id FK
        date paid_at
        bigint table_total
        bigint service_total
        bigint total
        bigint deposit_amount
        bigint penalty
        bigint remaining_amount
    }
```

`regulations` là bảng tham số một dòng, không có quan hệ.

## 3. Đối chiếu tên

| ERD đã nộp | Bảng đang dùng | Khác biệt |
| --- | --- | --- |
| LoaiSanh | `hall_types` | thêm `is_active` |
| Sanh | `halls` | thêm `is_active` |
| Ca | `shifts` | thêm `is_active` |
| MonAn | `dishes` | thêm `is_active` |
| DichVu | `services` | thêm `is_active` |
| QuyDinh | `regulations` | ràng buộc chỉ có một dòng |
| TiecCuoi | `bookings` | thêm `booked_at`, `note`, `created_by`, `hall_name`, `hall_type_name`, `shift_name`, `shift_time` (sảnh và ca lúc đặt) |
| CTDatMonAn | `booking_dishes` | thêm `dish_name` lúc đặt |
| CTDatDichVu | `booking_services` | thêm `service_name` lúc đặt |
| HoaDon | `invoices` | bỏ TenChuRe, TenCoDau vì đọc được qua `booking_id` và phiếu đã lưu là chỉ đọc |
| CTHD | `invoice_details` | |
| BaoCaoDoanhSo | `monthly_reports` | tách `month`, `year` |
| CTBaoCaoDoanhSo | `monthly_report_details` | `Ngay` lưu số ngày trong tháng |
| (không có) | `users` | CR-01 |

Khi nâng cấp, dừng các máy trạm cũ, sao lưu CSDL và chạy `pnpm db:migrate` trước khi dùng bản mới. Migration `20261230000200_booking_names` ưu tiên tên dịch vụ trên hóa đơn của từng phiếu. Các tên chưa từng được lưu trên chứng từ lấy theo danh mục tại lúc nâng cấp. Không thể khôi phục tên đã đổi nếu thiếu lịch sử. Giá và số tiền trên chứng từ giữ nguyên.

Tên bảng và cột dùng tiếng Anh theo quy ước trong `AGENTS.md`. Khóa chính là số tự tăng thay cho VARCHAR(20); mã hiển thị (PDT00001, HD00001) tạo từ khóa này.

Ghi chú trong ERD nói `CTHD.DonGia` là giá lúc lập hóa đơn. Điều này trái với QĐ4. Hệ thống chép giá từ `booking_services.unit_price`, tức giá lúc đặt, đúng với đường "copy DonGia" vẽ trong chính sơ đồ.

### 3.1. Script `Database_ERD.sql` và lược đồ đang chạy

Script là thiết kế CSDL theo ERD, chạy độc lập được trên PostgreSQL. Ứng dụng dùng migration của Prisma, không dùng script này. Hai bên giữ cùng quy tắc và được đối chiếu bằng test TC-D-01 đến TC-D-03.

| Nội dung | Script | Ứng dụng |
| --- | --- | --- |
| Tiền | `numeric(18,2)` | `BIGINT`, số nguyên đồng |
| Tỷ lệ phạt | 0,01 nghĩa là 1% | 1 nghĩa là 1% |
| Làm tròn tiền phạt | Hai chữ số thập phân | Đến đồng |
| Sức chứa, giá bàn tối thiểu | Trigger `KiemTraDatTiec` | `bookings.service.ts` |
| Tiền phạt | Trigger `TinhPhatTraTre` | `calculateInvoice` trong `rules.ts` |
| Giá dịch vụ trên hóa đơn | Trigger `LayGiaDaDat` | Chép từ `booking_services` khi lập hóa đơn |
| Tổng tiền | Cột tự tính (`GENERATED`) | Tính ở service, `CHECK` kiểm lại |
| Tiền cọc không vượt tổng dự kiến, tên danh mục không trùng | Không có | Có |
| Giờ của ca | Một mốc `time` | Khoảng giờ, ví dụ 10:00 - 14:00 |

## 4. Phụ thuộc hàm và dạng chuẩn

Các bảng danh mục và bảng chi tiết ở dạng chuẩn 3: mọi thuộc tính phụ thuộc trực tiếp vào khóa.

Những chỗ lưu dư thừa có chủ đích:

| Dữ liệu | Lý do |
| --- | --- |
| `unit_price` ở `booking_dishes`, `booking_services`; `table_price` ở `bookings` | Giữ giá tại thời điểm đặt (QĐ4, C08) |
| Các cột tiền ở `invoices`, `service_name` ở `invoice_details` | Hóa đơn là chứng từ, không đổi theo danh mục |
| `monthly_reports` và chi tiết | Bản chụp của báo cáo, tính lại được từ `invoices` |

Ràng buộc CHECK bảo đảm các cột dư thừa của hóa đơn luôn khớp nhau.

## 5. Ràng buộc toàn vẹn

| Quy định | Ràng buộc |
| --- | --- |
| QĐ2, không trùng lịch | `UNIQUE (hall_id, shift_id, event_date)` và đối chiếu `shift_time` trong giao dịch khóa dòng sảnh. Nếu giờ trên phiếu cũ không đọc được, sảnh được coi là bận trong ngày đó. |
| Mỗi tiệc tối đa một hóa đơn | `UNIQUE (booking_id)` ở `invoices` |
| Tên danh mục, tên đăng nhập không trùng | `UNIQUE (name)`, `UNIQUE (username)` |
| Mỗi tháng một báo cáo | `UNIQUE (month, year)` |
| Số bàn, đơn giá, tiền cọc hợp lệ | `CHECK` trên từng bảng |
| Tổng tiền hóa đơn đúng công thức | `CHECK` trên `invoices`, `invoice_details` |
| Tỷ lệ phạt từ 0 đến 100 | `CHECK` trên `regulations` |
| Không xóa danh mục đã dùng | Khóa ngoại `ON DELETE RESTRICT` |
| QĐ1, sức chứa, tiền cọc | Kiểm tra ở `bookings.service.ts` vì phụ thuộc nhiều bảng và chỉ áp dụng lúc lập phiếu |

## 6. Biểu mẫu và bảng

| Biểu mẫu | Bảng |
| --- | --- |
| BM1 | `halls`, `hall_types` |
| BM2 | `bookings`, `booking_dishes`, `booking_services`, `halls`, `shifts`, `dishes`, `services` |
| BM3 | `bookings`, `halls`, `shifts` |
| BM4 | `invoices`, `invoice_details`, `bookings` |
| BM5 | `monthly_reports`, `monthly_report_details` |
