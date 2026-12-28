# Tech Stack

Đồ án: **Quản lý nhà hàng tiệc cưới**. Sản phẩm là **ứng dụng desktop**, không làm web và app Android.

> Mục đánh dấu **(?)** chưa được chốt, cần nhóm thống nhất.

## Tổng quan

| Lớp | Lựa chọn |
| --- | --- |
| Ứng dụng desktop | Electron |
| Giao diện (renderer) | ReactJS + TypeScript |
| Xử lý nghiệp vụ (main process) | NodeJS + TypeScript |
| Cơ sở dữ liệu | PostgreSQL |
| ORM / migration | Prisma |
| Package manager | pnpm |

## Giao diện

- ReactJS + TypeScript, build bằng Vite (`electron-vite`)
- Điều hướng: React Router
- Dữ liệu từ main process: TanStack Query
- UI: Tailwind CSS + shadcn/ui
- Form và kiểm tra dữ liệu: React Hook Form + Zod
- Bảng và biểu đồ: TanStack Table, Recharts
- Lịch sảnh theo ngày và ca: FullCalendar
- Ngôn ngữ giao diện: tiếng Việt
- Ngày giờ: date-fns, múi giờ `Asia/Ho_Chi_Minh`

## Xử lý nghiệp vụ

- Giao diện gọi main process qua IPC (khai báo trong `preload`), không truy cập trực tiếp cơ sở dữ liệu
- Schema Zod dùng chung cho giao diện và main process
- Đăng nhập bằng tài khoản nội bộ, mật khẩu băm bằng argon2 hoặc bcrypt
- Phân quyền theo vai trò: Admin, Quản lý, Lễ tân, Kế toán
- Xuất báo cáo và hóa đơn (Excel/PDF)

## Cơ sở dữ liệu

- PostgreSQL, migration bằng Prisma Migrate và lưu trong git
- Chống đặt trùng: ràng buộc unique trên sảnh + ngày + ca
- Tiền lưu bằng số nguyên VND, không dùng số thực
- Dữ liệu mẫu cho môi trường phát triển
- Sao lưu bằng `pg_dump`

## Chức năng chính

| Module | Nội dung |
| --- | --- |
| Sảnh | loại sảnh, sảnh, số bàn tối đa, giá bàn tối thiểu |
| Đặt tiệc | cô dâu, chú rể, điện thoại, ngày, ca, số bàn, tiền cọc |
| Món ăn và dịch vụ | danh mục món ăn, dịch vụ, chọn cho từng tiệc |
| Hóa đơn và thanh toán | lập hóa đơn, tính tiền phạt, in hóa đơn |
| Báo cáo | doanh số theo tháng, chi tiết theo ngày |
| Quy định | cập nhật quy định theo QĐ6 |
| Tài khoản | đăng nhập, phân quyền |

## Bảo mật

- Electron: bật `contextIsolation` và `sandbox`, tắt `nodeIntegration`
- Kiểm tra dữ liệu và quyền trong main process, không chỉ ở giao diện
- Chuỗi kết nối cơ sở dữ liệu không commit lên git, chỉ commit `.env.example`

## Công cụ

- Git + GitHub, nhánh `main`, làm việc qua feature branch và pull request
- ESLint + Prettier
- Kiểm thử: Vitest, Playwright (kiểm thử đầu cuối cho Electron)
- PostgreSQL local bằng Docker Compose
- CI: GitHub Actions (lint, test, build)
- Đóng gói bộ cài: `electron-builder`

## Cấu trúc repo đề xuất

```text
QuanLyNhaHangTiecCuoi/
├── src/
│   ├── main/        # Node: nghiệp vụ, truy cập dữ liệu, IPC
│   ├── preload/     # cầu nối IPC
│   ├── renderer/    # giao diện React
│   └── shared/      # schema Zod, kiểu dữ liệu dùng chung
├── prisma/          # schema, migration, seed
├── docs/            # SRS, sơ đồ CSDL, báo cáo
├── STACK.md
└── STRUCTURE.md
```

## Câu hỏi còn mở

1. **(?)** Nhiều máy dùng chung một PostgreSQL (mạng nội bộ) hay mỗi máy chạy riêng? Nếu dùng chung, app kết nối thẳng tới cơ sở dữ liệu có chấp nhận được không, hay cần một API server riêng?
2. **(?)** Cần hỗ trợ hệ điều hành nào: chỉ Windows, hay cả macOS và Linux?
3. **(?)** Có cần Python cho báo cáo không? Nếu Node xuất được Excel/PDF thì bỏ Python để bộ cài đơn giản hơn.
4. **(?)** Bun có còn dùng không (ví dụ làm test runner)? Electron chạy bằng Node đi kèm.
