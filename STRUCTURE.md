# ỨNG DỤNG DESKTOP

Electron + React + TypeScript. Thư mục nghiệp vụ được nhóm theo chức năng.

## Thư mục

```text
src/
├── main/
│   ├── modules/          # auth, halls, bookings, menu, services, invoices, reports, regulations, users
│   │   └── <module>/     # ipc handler, service, repository
│   └── lib/              # prisma client, logger, xuất Excel/PDF
├── preload/              # API mà giao diện được phép gọi
├── renderer/
│   ├── app/              # route, layout, provider
│   ├── features/         # mỗi module một thư mục
│   ├── components/       # UI dùng chung
│   └── lib/              # định dạng VND, ngày
└── shared/               # schema Zod, kiểu dữ liệu, tên kênh IPC
prisma/                   # schema.prisma, migrations/, seed.ts
tests/                    # Vitest + Playwright
```

## Màn hình

| Màn hình | Nội dung | Vai trò |
| --- | --- | --- |
| Đăng nhập | đăng nhập bằng tài khoản nội bộ | tất cả |
| Trang chủ | tiệc trong ngày, hóa đơn chưa thanh toán | tất cả |
| Danh sách tiệc | tra cứu theo ngày, sảnh, cô dâu, chú rể | Lễ tân, Quản lý, Admin |
| Nhận đặt tiệc | thông tin tiệc, sảnh, ca, số bàn, món ăn, dịch vụ, tiền cọc | Lễ tân, Quản lý |
| Chi tiết tiệc | món ăn, dịch vụ, tiền cọc, hóa đơn | Lễ tân, Quản lý, Kế toán |
| Lịch sảnh | sảnh còn trống hoặc đã đặt theo ngày và ca | tất cả |
| Sảnh | quản lý loại sảnh và sảnh | Quản lý, Admin |
| Món ăn và dịch vụ | quản lý danh mục | Quản lý, Admin |
| Hóa đơn | lập hóa đơn, thanh toán, in | Kế toán, Quản lý |
| Báo cáo | doanh số tháng, xuất Excel/PDF | Quản lý, Kế toán, Admin |
| Quy định | cập nhật quy định (QĐ6) | Admin |
| Tài khoản | quản lý tài khoản và vai trò | Admin |

## Hành vi chung

- Tiền hiển thị dạng `1.250.000 ₫` (VND, số nguyên).
- Màn hình đặt tiệc chặn sảnh + ngày + ca đã có người đặt.
- Xóa dữ liệu phải có hộp thoại xác nhận.
- Có bản in cho hóa đơn và phiếu đặt tiệc (A4).

# CƠ SỞ DỮ LIỆU

PostgreSQL, quản lý bằng Prisma Migrate.

## Quan hệ

```mermaid
erDiagram
    HALL_TYPES ||--o{ HALLS : classifies
    HALLS ||--o{ BOOKINGS : hosts
    SHIFTS ||--o{ BOOKINGS : "time slot"
    USERS ||--o{ BOOKINGS : creates
    BOOKINGS ||--o{ BOOKING_DISHES : includes
    DISHES ||--o{ BOOKING_DISHES : "ordered in"
    BOOKINGS ||--o{ BOOKING_SERVICES : includes
    SERVICES ||--o{ BOOKING_SERVICES : "used in"
    BOOKINGS ||--o| INVOICES : "billed by"
    INVOICES ||--o{ INVOICE_DETAILS : contains
    SERVICES ||--o{ INVOICE_DETAILS : "billed in"
    MONTHLY_REPORTS ||--o{ MONTHLY_REPORT_DETAILS : contains
```

`REGULATIONS` là bảng tham số, không có quan hệ với bảng khác.

## Bảng

| Bảng | Sơ đồ CSDL | Cột chính |
| --- | --- | --- |
| `hall_types` | `LoaiSanh` | **id**, name, min_price_per_table |
| `halls` | | **id**, hall_type_id, name, max_tables, note |
| `shifts` | | **id**, name, time |
| `bookings` | `TiecCuoi` | **id**, hall_id, shift_id, booked_at, event_date, groom_name, bride_name, phone, table_count, spare_tables, table_price, deposit_amount, note, created_by |
| `dishes` | | **id**, name, unit_price, note, is_active |
| `booking_dishes` | | **booking_id, dish_id**, unit_price, note |
| `services` | | **id**, name, unit_price, is_active |
| `booking_services` | | **booking_id, service_id**, quantity, unit_price |
| `invoices` | `HoaDon` | **id**, booking_id (unique), paid_at, table_count, table_price, table_total, service_total, penalty, total, deposit_amount, remaining_amount |
| `invoice_details` | `CTHD` | **invoice_id, service_id**, service_name, quantity, unit_price, amount |
| `regulations` | `QuyDinh` | **id**, penalty_enabled, penalty_rate |
| `monthly_reports` | `BaoCaoDoanhSo` | **id**, month, year, total_revenue; unique (month, year) |
| `monthly_report_details` | `CTBaoCaoDoanhSo` | **report_id, day**, booking_count, revenue, revenue_ratio |
| `users` | | **id**, username (unique), password_hash, full_name, role, is_active |

Cột in đậm là khóa chính. Các bảng chi tiết dùng khóa ghép.

## Quy định và ràng buộc (theo SRS)

- **QĐ1:** có 5 loại sảnh A, B, C, D, E. Giá bàn của tiệc không thấp hơn giá bàn tối thiểu của loại sảnh.
- **QĐ2:** không đặt trùng sảnh + ngày + ca (unique trên `hall_id, shift_id, event_date`). Có 2 ca (Trưa, Tối), 100 món ăn và 20 dịch vụ.
- **QĐ4:** dịch vụ tính theo giá tại thời điểm đặt tiệc. Ngày thanh toán chuẩn là ngày tổ chức tiệc; nếu bật phạt, thanh toán trễ bị phạt 1% mỗi ngày.
- **QĐ6:** cho phép cập nhật loại sảnh, giá bàn tối thiểu, ca, món ăn, dịch vụ và bật/tắt phạt.
- Số bàn không vượt quá `max_tables` của sảnh.
- Cột tiền là số nguyên VND.

## Mở rộng (SRS chưa quy định, chưa làm)

- Hủy tiệc và trạng thái tiệc.
- Ghi nhận nhiều lần thanh toán (bảng `payments` liên kết với `invoices`, làm rõ cách tính tiền cọc). Hiện tại thanh toán thể hiện qua `invoices` và `invoice_details`.
- Bảng `customers` (sơ đồ lưu tên cô dâu, chú rể và điện thoại ngay trong `TiecCuoi`).
- Phân công nhân viên cho tiệc, nhật ký thao tác (audit log).

## Cần nhóm xác nhận

- **(?)** Cách tính bàn dự trữ, và bàn dự trữ có tính vào `max_tables` không.
- **(?)** Tiền phạt tính trên khoản nào (tổng hóa đơn hay khoản còn lại) và đếm số ngày trễ thế nào.

## Dữ liệu mẫu

- Mỗi vai trò 1 tài khoản.
- 5 loại sảnh A–E và một số sảnh.
- 2 ca: Trưa, Tối.
- 100 món ăn, 20 dịch vụ.
- Một số tiệc và hóa đơn mẫu.

# KÊNH IPC

Giao diện gọi main process qua các kênh sau.

| Nhóm | Kênh |
| --- | --- |
| Đăng nhập | `auth:login`, `auth:logout` |
| Sảnh | `hallTypes:list/create/update`, `halls:list/create/update`, `halls:availability` |
| Đặt tiệc | `bookings:list/get/create/update` |
| Món ăn, dịch vụ | `dishes:list/create/update`, `services:list/create/update` |
| Hóa đơn | `invoices:create/get/pay/exportPdf` |
| Báo cáo | `reports:monthly`, `reports:export` |
| Quy định | `regulations:get/update`, `shifts:list/update` |
| Tài khoản | `users:list/create/update` |
