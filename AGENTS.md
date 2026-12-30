# AGENTS.md

Hướng dẫn chung cho Codex và Claude Code khi làm việc trong repo này.

## Ngôn ngữ

Ưu tiên **tiếng Việt**: trả lời, tài liệu, chữ trên giao diện, mô tả PR và review. Tên biến, hàm, bảng trong code dùng tiếng Anh.

## Hiện trạng

Đồ án SE104 (UIT): quản lý nhà hàng tiệc cưới. Đã có ứng dụng Electron đủ F01-F06, đăng nhập ba vai trò, test và CI/CD.

```bash
corepack enable            # một lần, để có lệnh pnpm
pnpm install
cp .env.example .env
pnpm db:start              # PostgreSQL nhúng, giữ cửa sổ này mở
pnpm db:migrate && pnpm db:seed
pnpm dev
pnpm lint && pnpm typecheck && pnpm test     # unit và integration, cần CSDL đang chạy
pnpm build && pnpm test:e2e                  # E2E chạy trên bản build
pnpm dist                                    # bộ cài Windows trong dist/
```

Repo dùng SHA-256 làm định dạng object của git, nên CI cần `actions/checkout` từ v6.0.3.

Làm việc qua feature branch và pull request vào `main`.

## Tài liệu

- `docs/README.md`: mục lục tài liệu theo từng bước của quy trình.
- `docs/01-dac-ta/SRS.md`: đặc tả v1.4, **nguồn chuẩn** về phạm vi và quy định. `docs/nop-bai/SRS_Spec.pdf` là bản v1.3 đã nộp.
- `docs/03-thiet-ke/`: kiến trúc (ADR), CSDL và bảng đối chiếu tên với `docs/nop-bai/Database_ERD.pdf`.
- `docs/03-thiet-ke/Database_ERD.sql`: script thiết kế CSDL theo ERD (tên tiếng Việt). Ứng dụng chạy bằng `prisma/migrations`; test TC-D giữ hai bên cùng quy tắc.
- `docs/02-mo-hinh/`: sơ đồ UML dạng Mermaid, chuyển từ `docs/nop-bai/system_modeling.pdf`.
- `docs/03-thiet-ke/cong-nghe.md`, `docs/03-thiet-ke/cau-truc.md`: công nghệ, thư mục, màn hình, kênh IPC.
- Đổi hành vi thì sửa SRS, bảng truy vết `docs/truy-vet.md` và test trong cùng pull request.

Đọc chữ trong PDF: `pdftotext -layout -enc UTF-8 <file> -`

## Kiến trúc

Chỉ làm ứng dụng desktop Electron, không làm web và Android.

- Renderer (React) không truy cập cơ sở dữ liệu; mọi thứ đi qua IPC khai báo trong `preload`.
- Main process chia theo chức năng (`src/main/modules/<module>/<module>.service.ts`). Kênh IPC, vai trò và schema khai báo tập trung ở `src/main/routes.ts`; mọi lời gọi đi qua `src/main/dispatch.ts`.
- `src/shared/` chứa schema Zod, kiểu dữ liệu và tên kênh IPC dùng chung cho hai phía.
- Kiểm tra dữ liệu và quyền phải nằm ở main process. Bật `contextIsolation`, `sandbox`; tắt `nodeIntegration`.
- Tên bảng tiếng Anh trong `docs/03-thiet-ke/cau-truc.md` ứng với tên tiếng Việt trong ERD (ví dụ `bookings` = `TiecCuoi`, `invoices` = `HoaDon`).

## Quy định nghiệp vụ

- Phạm vi F01–F06: sảnh, đặt tiệc, tra cứu, hóa đơn, báo cáo tháng, thay đổi quy định. Biểu mẫu BM1–BM5 quy định các trường và cột bắt buộc.
- QĐ1: loại sảnh A–E, giá bàn tối thiểu 1.000.000 / 1.100.000 / 1.200.000 / 1.400.000 / 1.600.000 VND.
- QĐ2: không đặt trùng sảnh + ngày + ca (ràng buộc unique). Hai ca Trưa, Tối; 100 món ăn, 20 dịch vụ.
- QĐ4: hóa đơn dùng giá dịch vụ đã ghi trên phiếu đặt, không lấy giá hiện tại. Ngày thanh toán chuẩn là ngày tiệc; trễ phạt 1%/ngày nếu bật phạt.
- QĐ6: loại sảnh, giá tối thiểu, ca, món ăn, dịch vụ và bật/tắt phạt là dữ liệu sửa được, không hardcode.
- Tiền là số nguyên VND. Múi giờ `Asia/Ho_Chi_Minh`.

## Đã chốt ngày 29/12/2026

C01-C10 có quyết định ở SRS mục 4.2, thay đổi được mô tả trong `docs/01-dac-ta/CR-01.md`. Muốn đổi các quyết định này thì hỏi nhóm trước.

- Đăng nhập với ba vai trò theo SRS, không có màn hình quản lý tài khoản.
- Hóa đơn dùng giá dịch vụ lúc đặt (QĐ4), không theo ghi chú trong `docs/nop-bai/Database_ERD.pdf`.
- PostgreSQL dùng chung trong mạng LAN, không có API server; chạy trên Windows; không dùng Python, Bun.
