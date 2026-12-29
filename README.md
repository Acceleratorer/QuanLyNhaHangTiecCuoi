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

Dự án đang ở giai đoạn phân tích và thiết kế, **chưa có mã nguồn**.

| Hạng mục | Trạng thái |
| --- | --- |
| Đặc tả yêu cầu | ✅ [`SRS_Spec.pdf`](SRS_Spec.pdf) (V1.3) |
| Thiết kế cơ sở dữ liệu | ✅ [`Database_ERD.pdf`](Database_ERD.pdf) |
| Prompt mô hình hóa UML | ✅ [`system_modeling.pdf`](system_modeling.pdf) |
| Công nghệ và kiến trúc | 📝 Bản nháp: [`STACK.md`](STACK.md), [`STRUCTURE.md`](STRUCTURE.md) |
| Hướng dẫn cho Codex / Claude Code | ✅ [`AGENTS.md`](AGENTS.md) |
| Source code | ⏳ Chưa bắt đầu |

## Kiến trúc dự kiến

```mermaid
flowchart LR
    U[Nhân viên / Quản lý] --> R[Renderer: React]
    R -->|IPC qua preload| M[Main process: Node.js]
    M -->|Prisma| D[(PostgreSQL)]
    M --> X[Xuất Excel / PDF]
```

Giao diện không truy cập trực tiếp cơ sở dữ liệu. Kiểm tra dữ liệu và quyền nằm ở main process.

## Đóng góp

Tạo feature branch từ `main`, commit, rồi mở pull request để nhóm review.
