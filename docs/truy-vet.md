# Bảng truy vết yêu cầu

Đổi một yêu cầu thì đi theo hàng tương ứng để biết phải sửa gì và chạy lại test nào.

| Yêu cầu | Mô hình | Bảng dữ liệu | Mã nguồn xử lý | Màn hình | Test case |
| --- | --- | --- | --- | --- | --- |
| F01, BM1, QĐ1 | Use case F01; lớp Sanh, LoaiSanh | `halls`, `hall_types` | `modules/halls` | `Halls.tsx` | TC-F01, TC-E-03 |
| F02, BM2, QĐ2 | Hoạt động 2.1; tuần tự 4.1 | `bookings`, `booking_dishes`, `booking_services` | `modules/bookings` | `BookingForm.tsx` | TC-F02, TC-U-13 đến 16, TC-E-03 |
| F03, BM3 | Hoạt động 2.2 | `bookings`, `halls`, `shifts` | `modules/bookings` | `BookingSearch.tsx`, `BookingDetail.tsx` | TC-F03, TC-E-04 |
| F04, BM4, QĐ4 | Hoạt động 2.2; tuần tự 4.2 | `invoices`, `invoice_details` | `modules/invoices`, `shared/rules.ts` | `Invoices.tsx` | TC-F04, kiểm tra xác nhận quy định và bản xem trước, TC-U-02 đến 10, TC-D, TC-E-04 |
| F05, BM5 | Hoạt động 2.3 | `monthly_reports`, `monthly_report_details` | `modules/reports`, `shared/rules.ts` | `Reports.tsx` | TC-F05, TC-U-11, 12, TC-E-05 |
| F06, QĐ6 | Hoạt động 2.3; trạng thái 5.2 | `regulations`, các bảng danh mục | `modules/regulations`, `modules/catalog` | `Regulations.tsx` | TC-F06, kiểm tra loại sảnh và giờ ca đã đặt, TC-U-17, TC-E-05 |
| CR-01, NFR-04 | Điều kiện trước của mọi use case | `users` | `modules/auth`, `dispatch.ts` | `Access.tsx` | TC-A, TC-S, TC-E-02, TC-E-06 |
| NFR-01, 02, 03 | | chỉ mục `event_date`, `paid_at` | | | TC-P |
| NFR-05 | | | `lib/connection.ts` | `Access.tsx` | TC-E-01 |
| NFR-06 | | unique của `bookings` | `lib/errors.ts` | | TC-F02-10 |
| NFR-07, 08 | | | `lib/db.ts`, `dispatch.ts` | | TC-R |
| NFR-09 | | | `docker-compose.yml` | | Job CSDL của CI |
| NFR-10 | | | `electron-builder.config.cjs` | | Job đóng gói của CI |
| NFR-11 | | | `renderer/src/lib/format.ts` | Mọi màn hình | TC-E, UAT |
