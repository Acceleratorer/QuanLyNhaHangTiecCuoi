# ỨNG DỤNG DESKTOP

Electron + React + TypeScript. Thư mục nghiệp vụ được nhóm theo chức năng.

## Thư mục

```text
src/
├── main/
│   ├── index.ts          # cửa sổ, IPC, xuất PDF/CSV
│   ├── dispatch.ts       # kiểm tra phiên, quyền, dữ liệu rồi gọi service
│   ├── routes.ts         # bảng kênh IPC: vai trò, schema, hàm xử lý
│   ├── modules/          # auth, halls, catalog, bookings, invoices, reports, regulations
│   └── lib/              # Prisma client, băm mật khẩu, lưu kết nối, lỗi
├── preload/              # API mà giao diện được phép gọi
├── renderer/src/
│   ├── App.tsx           # menu theo vai trò, định tuyến
│   ├── features/         # mỗi màn hình một file
│   ├── components/       # UI dùng chung
│   └── lib/              # gọi API, định dạng VND và ngày
└── shared/               # quy tắc tính toán, schema Zod, kiểu của cầu nối IPC
prisma/                   # schema.prisma, migrations/, seed.ts
tests/                    # unit, integration (Vitest), e2e (Playwright)
docs/                     # tài liệu theo từng bước của quy trình
```

## Màn hình

| Màn hình | Nội dung | Vai trò |
| --- | --- | --- |
| Kết nối CSDL | nhập máy chủ lần đầu | mọi người |
| Đăng nhập | tài khoản nội bộ | mọi người |
| Trang chủ | tiệc hôm nay, tiệc chưa có hóa đơn, tình trạng sảnh theo ngày và ca | tất cả (sảnh: tiếp nhận, quản lý) |
| Nhận đặt tiệc | BM2 | tiếp nhận, quản lý |
| Tra cứu tiệc | BM3, chi tiết phiếu | tất cả |
| Lập hóa đơn | BM4 | thanh toán, quản lý |
| Danh sách sảnh | BM1 | tiếp nhận, quản lý |
| Báo cáo tháng | BM5, xuất CSV và PDF | quản lý |
| Thay đổi quy định | QĐ6 | quản lý |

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
| `bookings` | `TiecCuoi` | **id**, hall_id, hall_type_name, shift_id, shift_time, booked_at, event_date, groom_name, bride_name, phone, table_count, spare_tables, table_price, deposit_amount, note, created_by |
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

## Dữ liệu mẫu

- Mỗi vai trò 1 tài khoản.
- 5 loại sảnh A–E và một số sảnh.
- 2 ca: Trưa, Tối.
- 100 món ăn, 20 dịch vụ.
- Một số tiệc và hóa đơn mẫu.

# KÊNH IPC

Danh sách đầy đủ kèm vai trò và schema nằm ở `src/main/routes.ts`.

| Nhóm | Kênh |
| --- | --- |
| Tài khoản | `auth:login`, `auth:me`, `auth:logout`, `auth:changePassword` |
| Sảnh | `halls:list/save/remove/availability` |
| Danh mục | `hallTypes`, `shifts`, `dishes`, `services`: mỗi nhóm có `list/save/remove` |
| Đặt tiệc | `bookings:create/search/get` |
| Hóa đơn | `invoices:preview/create/get` |
| Báo cáo | `reports:monthly` |
| Quy định | `regulations:get/save` |
