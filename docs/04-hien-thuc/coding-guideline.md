# Quy ước lập trình

[Mục lục tài liệu](../README.md) · [Bảng truy vết](../truy-vet.md)

Thay mục 1 của báo cáo hiện thực trước, vốn viết cho Spring Boot. Lý do đổi: ADR-01 trong [kiến trúc](../03-thiet-ke/kien-truc.md).

## 1. Đặt tên

| Đối tượng | Quy ước | Ví dụ |
| --- | --- | --- |
| Biến, hàm | camelCase, tiếng Anh | `tablePriceOf` |
| Kiểu, component | PascalCase | `BookingForm` |
| Hằng số cấu hình | UPPER_SNAKE_CASE | `SEARCH_LIMIT` |
| Bảng, cột CSDL | snake_case, bảng số nhiều | `booking_dishes.unit_price` |
| Kênh IPC | `nhóm:hànhĐộng` | `bookings:create` |
| Chữ trên giao diện, thông báo, chú thích | tiếng Việt có dấu | |

## 2. Quy tắc viết mã

- Đầu mỗi file có chú thích mục đích, tối đa 5 dòng.
- Chú thích giải thích lý do hoặc quy định nghiệp vụ (ghi mã QĐ, C), không diễn lại câu lệnh.
- Không emoji, không để lại lệnh in gỡ lỗi. ESLint chặn `console.log`.
- TypeScript `strict`, không dùng `any`.
- Tiền là số nguyên VND. Ngày trao đổi giữa các tầng dạng `YYYY-MM-DD`.
- Định dạng bằng Prettier, không chỉnh tay.

## 3. Quy tắc theo tầng

- **Renderer** chỉ hiển thị và gọi `call(kênh, dữ liệu)`. Số tiền tính ở đây chỉ để xem trước.
- **Main** quyết định mọi thứ. Thêm chức năng nghĩa là thêm một dòng trong `routes.ts` gồm vai trò, schema và hàm service.
- **Service** đọc giá từ CSDL, không nhận giá từ giao diện. Ghi nhiều bảng thì ghi trong một transaction.
- **Shared** không gọi CSDL, Electron hay React.

## 4. Xử lý lỗi

- Lỗi nghiệp vụ: `throw new AppError('thông báo tiếng Việt')`, hiển thị nguyên văn cho người dùng.
- Lỗi khác: `dispatch.ts` ghi vào `main.log` và trả thông báo chung, không để lộ chi tiết kỹ thuật.
- Không dùng `catch` rỗng, trừ khi có chú thích vì sao bỏ qua được.

## 5. Git

- `main` luôn chạy được. Mỗi việc một nhánh `feature/...` hoặc `hotfix/...`, gộp qua pull request có ít nhất một thành viên khác review và CI xanh.
- Commit theo dạng `loại: nội dung` với loại là `feat`, `fix`, `test`, `docs`, `ci`, `chore`.
- Không commit `.env`, bản sao lưu, bộ cài.

## 6. Kiểm tra trước khi mở pull request

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build && pnpm test:e2e
```

Sửa lỗi thì viết test tái hiện trước, sửa sau. Đổi hành vi thì cập nhật SRS và [bảng truy vết](../truy-vet.md) trong cùng pull request.
