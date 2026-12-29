# AGENTS.md

Hướng dẫn chung cho Codex và Claude Code khi làm việc trong repo này.

## Ngôn ngữ

Ưu tiên **tiếng Việt**: trả lời, tài liệu, chữ trên giao diện, mô tả PR và review. Tên biến, hàm, bảng trong code dùng tiếng Anh.

## Hiện trạng

Đồ án SE104 (UIT): quản lý nhà hàng tiệc cưới. Repo mới **chỉ có tài liệu**, chưa có mã nguồn, `package.json` hay test, nên chưa có lệnh build, lint, test. Bổ sung vào đây sau khi khởi tạo dự án.

Công cụ dự kiến (`STACK.md`): pnpm, `electron-vite`, ESLint + Prettier, Vitest, Playwright, Prisma Migrate, PostgreSQL bằng Docker Compose, `electron-builder`, GitHub Actions.

Làm việc qua feature branch và pull request vào `main`.

## Tài liệu

- `SRS_Spec.pdf`: đặc tả yêu cầu V1.3, **nguồn chuẩn** về phạm vi và quy định.
- `Database_ERD.pdf`: sơ đồ CSDL, tên bảng tiếng Việt.
- `system_modeling.pdf`: các prompt dùng để sinh sơ đồ UML, không chứa sơ đồ.
- `STACK.md`: công nghệ. Mục đánh dấu **(?)** chưa chốt.
- `STRUCTURE.md`: thư mục, màn hình, bảng, kênh IPC, dữ liệu mẫu.

Đọc chữ trong PDF: `pdftotext -layout -enc UTF-8 <file> -`

## Kiến trúc (dự kiến)

Chỉ làm ứng dụng desktop Electron, không làm web và Android.

- Renderer (React) không truy cập cơ sở dữ liệu; mọi thứ đi qua IPC khai báo trong `preload`.
- Main process chia theo chức năng (`src/main/modules/<module>/`: IPC handler, service, repository), tương ứng với `src/renderer/features/`.
- `src/shared/` chứa schema Zod, kiểu dữ liệu và tên kênh IPC dùng chung cho hai phía.
- Kiểm tra dữ liệu và quyền phải nằm ở main process. Bật `contextIsolation`, `sandbox`; tắt `nodeIntegration`.
- Tên bảng tiếng Anh trong `STRUCTURE.md` ứng với tên tiếng Việt trong ERD (ví dụ `bookings` = `TiecCuoi`, `invoices` = `HoaDon`).

## Quy định nghiệp vụ

- Phạm vi F01–F06: sảnh, đặt tiệc, tra cứu, hóa đơn, báo cáo tháng, thay đổi quy định. Biểu mẫu BM1–BM5 quy định các trường và cột bắt buộc.
- QĐ1: loại sảnh A–E, giá bàn tối thiểu 1.000.000 / 1.100.000 / 1.200.000 / 1.400.000 / 1.600.000 VND.
- QĐ2: không đặt trùng sảnh + ngày + ca (ràng buộc unique). Hai ca Trưa, Tối; 100 món ăn, 20 dịch vụ.
- QĐ4: hóa đơn dùng giá dịch vụ đã ghi trên phiếu đặt, không lấy giá hiện tại. Ngày thanh toán chuẩn là ngày tiệc; trễ phạt 1%/ngày nếu bật phạt.
- QĐ6: loại sảnh, giá tối thiểu, ca, món ăn, dịch vụ và bật/tắt phạt là dữ liệu sửa được, không hardcode.
- Tiền là số nguyên VND. Múi giờ `Asia/Ho_Chi_Minh`.

## Chưa chốt — hỏi trước khi làm

SRS mục 4.2 ghi C01–C10 "Đã xác nhận", nhưng chỉ có nghĩa nhóm đồng ý là cần làm rõ, chưa có phương án. Gồm: đổi/hủy tiệc, tiền cọc tối thiểu, bàn dự trữ có tính vào sức chứa không, khoản tính phạt và cách đếm ngày, tiền món ăn có nằm trong giá bàn không, ngày ghi nhận doanh thu, quy định mới có áp dụng cho phiếu cũ không.

Tài liệu đang mâu thuẫn:

- **Đăng nhập và vai trò:** SRS 2.2 không cho tự thêm đăng nhập, quản lý nhân sự thành chức năng chính thức, và đề xuất ba vai trò (tiếp nhận, thanh toán, quản lý). `STACK.md`, `STRUCTURE.md` lại có đăng nhập, bảng `users` và bốn vai trò.
- **Giá dịch vụ:** ghi chú ERD nói `CTHD.DonGia` là giá lúc lập hóa đơn; QĐ4 yêu cầu giá lúc đặt (`booking_services.unit_price`).

Về triển khai: PostgreSQL dùng chung trong mạng LAN hay mỗi máy một bản (có cần API server không), hệ điều hành hỗ trợ, có dùng Python/Bun không.
