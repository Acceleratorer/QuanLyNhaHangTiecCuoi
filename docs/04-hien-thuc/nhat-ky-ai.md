# Nhật ký sử dụng AI

[Mục lục tài liệu](../README.md) · [Bảng truy vết](../truy-vet.md)

Các lần dùng AI trước (SRS, UML, ERD) đã ghi trong ba file PDF gốc. File này ghi giai đoạn hiện thực, kiểm thử và triển khai.

## 1. Công cụ và phạm vi

| Mục | Nội dung |
| --- | --- |
| Công cụ | Claude Code, mô hình Claude Opus 5.6 |
| Ngày | 29/12/2026 |
| Người điều khiển | Lê Minh Nhựt Tân |
| AI đã làm | Mã nguồn, schema, migration, dữ liệu mẫu, test, cấu hình CI/CD, chuyển PDF sang Markdown, bản thảo tài liệu trong `docs/` |
| Người đã quyết định | Công nghệ (Electron, React, TypeScript, Vite, PostgreSQL), chấp nhận phương án nghiệp vụ C01-C10 do AI đề xuất, phạm vi bài nộp |

## 2. Prompt chính

Trích phần nội dung, giữ ý và bỏ đường dẫn máy cá nhân.

1. "Xây dựng một quy trình làm phần mềm theo đúng quy chuẩn và hợp lý, đúng với hướng dẫn của môn, có sẵn sản phẩm hoàn chỉnh. Các file PDF trong git nên được chuẩn hóa về scheme hoặc dạng mã giả để tiện theo dõi. Ưu tiên dùng các tài liệu đã được cung cấp. Quy trình: đặc tả yêu cầu, mô hình hóa, thiết kế kiến trúc và dữ liệu, hiện thực, kiểm thử, CI/CD. Nêu ra các yêu cầu và thắc mắc cần giải đáp."
2. "A: Electron với React TypeScript, JS (Vite) làm nền, PostgreSQL. B: cứ xử lý theo ý bạn rồi báo cáo lại. C: hôm nay là hạn nộp lần 5, kiểm thử và triển khai."

Trước khi viết mã, AI đã đọc tài liệu của nhóm và của môn, rồi liệt kê các điểm mâu thuẫn và câu hỏi để người điều khiển trả lời.

## 3. Lỗi trong đầu ra của AI, phát hiện nhờ kiểm chứng

| Lỗi | Phát hiện bằng |
| --- | --- |
| Đơn giá tối đa quá lớn làm tổng tiền vượt số nguyên an toàn | Rà lại schema, viết test biên TC-U-16 |
| Ký tự `%` trong ô tra cứu khớp mọi tiệc | TC-F03-01 |
| Không thêm lại được món đã ngừng sử dụng | TC-F06-05 |
| Mất kết nối CSDL nhưng báo "lỗi hệ thống" | TC-R-01 |
| Báo lỗi dù đã kết nối được khi máy không có kho khóa | TC-E-01 chạy trên Linux ở CI |
| Gợi ý nằm trong nhãn ô nhập, trình đọc màn hình đọc sai tên ô | TC-E-03 |
| Workflow CI dùng `checkout@v4`, không đọc được repo SHA-256 | Lần chạy CI đầu tiên |
| Tự chọn cách tính phạt trên phần còn lại sau cọc, khác script CSDL của nhóm | Đối chiếu với [`Database_ERD.sql`](../03-thiet-ke/Database_ERD.sql), TC-D-01 |
| Ngày trong CSV dạng ngày/tháng/năm, Excel vùng Mỹ đọc nhầm ngày và tháng | Mở file bằng Excel khi chạy UAT-05 |

Mã do AI sinh biên dịch được và nhìn hợp lý ở cả chín trường hợp. Lỗi chỉ lộ ra khi chạy với CSDL thật, giá trị biên, môi trường khác, hoặc khi đối chiếu với tài liệu của nhóm.

## 4. Đánh giá

**Hữu ích:** dựng khung nhanh, giữ nhất quán giữa schema, kiểu dữ liệu và giao diện, viết được nhiều test biên.

**Hạn chế:** test do AI viết cho mã cũng do AI viết dễ có chung điểm mù. Vì vậy kết quả mong đợi của các test tính tiền được lấy từ công thức trong SRS và tính tay, không lấy từ kết quả chạy.

**Việc nhóm cần tự làm trước khi nộp hoặc bảo vệ:**

- Đọc và giải thích được `dispatch.ts`, `bookings.service.ts`, `invoices.service.ts`, `rules.ts`.
- Tự thao tác lại 6 kịch bản kiểm thử chấp nhận.
- Nhận xét của từng thành viên: `<điền>`
