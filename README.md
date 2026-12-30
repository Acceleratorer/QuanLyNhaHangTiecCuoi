<!-- Banner -->
<p align="center">
  <a href="https://www.uit.edu.vn/" title="Trường Đại học Công nghệ Thông tin">
    <img src="https://i.imgur.com/WmMnSRt.png" alt="Trường Đại học Công nghệ Thông tin | University of Information Technology">
  </a>
</p>

<h1 align="center"><b>NHẬP MÔN CÔNG NGHỆ PHẦN MỀM</b></h1>

<h2 align="center">QUẢN LÝ NHÀ HÀNG TIỆC CƯỚI </h2>

<p align="center">
- Mã lớp: SE104.R12<br>
- Năm học: HK1 (2026 - 2027)<br>
- Giảng viên: TS. Huỳnh Ngọc Tín<br>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Electron-47848F?style=for-the-badge&logo=electron&logoColor=white" alt="Electron">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License: MIT"></a>
</p>

<p align="center">
  <a href="#thành-viên-nhóm">Thành viên</a> · <a href="#chức-năng">Chức năng</a> · <a href="#trạng-thái-repository">Trạng thái</a> · <a href="SRS_Spec.pdf">SRS</a> · <a href="Database_ERD.pdf">ERD</a> · <a href="STRUCTURE.md">Kiến trúc</a>
</p>

## Thành viên nhóm

| STT | MSSV | Họ và Tên | Chức vụ | Github | Email |
| ---: | :---: | --- | --- | --- | --- |
| 1 | 25521650 | Lê Minh Nhựt Tân | Thành viên | [Acceleratorer](https://github.com/Acceleratorer) | 25521650@gm.uit.edu.vn |
| 2 | 25520097 | Phùng Thế Tuấn Anh | Thành viên | [bluek7041-code](https://github.com/bluek7041-code) | 25520097@gm.uit.edu.vn |
| 3 | 25520077 | Nguyễn Hữu Tuấn Anh | Thành viên | [RomeoDiTimJuliet](https://github.com/RomeoDiTimJuliet) | 25520077@gm.uit.edu.vn |

## Giới thiệu

Ứng dụng desktop giúp nhà hàng tiệc cưới quản lý sảnh, nhận đặt tiệc, lập hóa đơn và theo dõi doanh số.

Một luồng sử dụng tiêu biểu:

1. Nhân viên tiếp nhận xem sảnh còn trống theo ngày và ca.
2. Lập phiếu đặt tiệc: cô dâu, chú rể, sảnh, số bàn, món ăn, dịch vụ, tiền cọc.
3. Tra cứu lại phiếu khi khách cần.
4. Nhân viên thanh toán lập hóa đơn, tính tiền phạt nếu trả trễ.
5. Quản lý xem báo cáo doanh số tháng và cập nhật quy định.

## Chức năng

| Mã | Chức năng | Biểu mẫu |
| :---: | --- | :---: |
| F01 | Tiếp nhận và quản lý sảnh | BM1 |
| F02 | Nhận đặt tiệc cưới | BM2 |
| F03 | Tra cứu tiệc cưới | BM3 |
| F04 | Lập hóa đơn thanh toán | BM4 |
| F05 | Lập báo cáo doanh số tháng | BM5 |
| F06 | Thay đổi quy định | — |

### Quy định chính

- **5 loại sảnh A–E**, giá bàn tối thiểu từ 1.000.000 đến 1.600.000 ₫.
- **Không đặt trùng** sảnh trong cùng ngày và ca (Trưa hoặc Tối).
- Dịch vụ tính theo **giá lúc đặt tiệc**, đổi bảng giá không ảnh hưởng phiếu cũ.
- Thanh toán trễ **phạt 1%/ngày** (bật/tắt được).

## Trạng thái repository

Đã hiện thực đủ F01-F06, có đăng nhập ba vai trò, kiểm thử tự động và bộ cài Windows.

| Bước | Tài liệu |
| --- | --- |
| Đặc tả yêu cầu | [`docs/01-dac-ta`](docs/01-dac-ta/SRS.md) (v1.4), bản đã nộp [`SRS_Spec.pdf`](SRS_Spec.pdf) (v1.3) |
| Mô hình hóa | [`docs/02-mo-hinh`](docs/02-mo-hinh/mo-hinh-uml.md), bản đã nộp [`system_modeling.pdf`](system_modeling.pdf) |
| Thiết kế | [Kiến trúc](docs/03-thiet-ke/kien-truc.md), [dữ liệu](docs/03-thiet-ke/du-lieu.md), bản đã nộp [`Database_ERD.pdf`](Database_ERD.pdf), [script SQL](Database_ERD.sql) |
| Hiện thực | [Quy ước lập trình](docs/04-hien-thuc/coding-guideline.md), [nhật ký dùng AI](docs/04-hien-thuc/nhat-ky-ai.md) |
| Kiểm thử | [Tài liệu kiểm thử](docs/05-kiem-thu/kiem-thu.md) |
| Triển khai | [Tài liệu triển khai](docs/06-trien-khai/trien-khai.md) |
| Truy vết | [Yêu cầu, thiết kế, mã nguồn, test](docs/truy-vet.md) |

![Màn hình nhận đặt tiệc](docs/images/05-nhan-dat-tiec.png)

## Chạy thử trên máy phát triển

Cần Node.js 22.18 trở lên. Không cần Docker.

```bash
corepack enable
pnpm install
cp .env.example .env      # rồi đổi mật khẩu trong file này
pnpm db:start             # PostgreSQL nhúng, giữ cửa sổ này mở
```

Mở cửa sổ thứ hai:

```bash
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Tài khoản mẫu: `tiepnhan`, `thanhtoan`, `quanly`. Mỗi tài khoản có mật khẩu khởi tạo riêng trong `.env`: `SEED_PASSWORD_RECEPTION`, `SEED_PASSWORD_CASHIER`, `SEED_PASSWORD_MANAGER`. Trước khi bàn giao, quản trị viên đăng nhập từng tài khoản và đổi mật khẩu riêng, rồi cung cấp an toàn cho người dùng.

Kiểm thử: `pnpm test` (cần CSDL đang chạy), `pnpm build` rồi `pnpm test:e2e`. Đóng gói: `pnpm dist`.

## Kiến trúc

```mermaid
flowchart LR
    U[Nhân viên / Quản lý] --> R[Renderer: React]
    R -->|IPC qua preload| M[Main process: Node.js]
    M -->|Prisma| D[(PostgreSQL)]
    M --> X[Xuất CSV / PDF]
```

Giao diện không truy cập trực tiếp cơ sở dữ liệu. Kiểm tra dữ liệu và quyền nằm ở main process.

## Đóng góp

Tạo feature branch từ `main`, commit, rồi mở pull request để nhóm review.
