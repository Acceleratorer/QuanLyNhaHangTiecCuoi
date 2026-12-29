# Tài liệu dự án

Quy trình đi theo thứ tự dưới đây. Mỗi bước lấy đầu ra của bước trước làm đầu vào.

```mermaid
flowchart LR
    A[1. Đặc tả yêu cầu] --> B[2. Mô hình hóa]
    B --> C[3. Thiết kế<br/>kiến trúc, dữ liệu]
    C --> D[4. Hiện thực]
    D --> E[5. Kiểm thử]
    E --> F[6. Triển khai]
    F -.->|phiếu thay đổi CR| A
```

| Bước | Tài liệu trong git | Bản đã nộp |
| --- | --- | --- |
| 1. Đặc tả | [SRS v1.4](01-dac-ta/SRS.md), [CR-01](01-dac-ta/CR-01.md) | [SRS_Spec.pdf](../SRS_Spec.pdf) (v1.3) |
| 2. Mô hình hóa | [Mô hình UML](02-mo-hinh/mo-hinh-uml.md) | [system_modeling.pdf](../system_modeling.pdf) |
| 3. Thiết kế | [Kiến trúc](03-thiet-ke/kien-truc.md), [dữ liệu](03-thiet-ke/du-lieu.md) | [Database_ERD.pdf](../Database_ERD.pdf), [script SQL](../Database_ERD.sql) |
| 4. Hiện thực | [Quy ước lập trình](04-hien-thuc/coding-guideline.md), [nhật ký AI](04-hien-thuc/nhat-ky-ai.md) | |
| 5. Kiểm thử | [Tài liệu kiểm thử](05-kiem-thu/kiem-thu.md), [test case](05-kiem-thu/test-cases.md), [hướng dẫn thử chấp nhận](05-kiem-thu/huong-dan-uat.md) | [Kiểm thử và triển khai](nop-bai/25521650_LeMinhNhutTan_KiemthuTrienkhai.pdf) |
| 6. Triển khai | [Tài liệu triển khai](06-trien-khai/trien-khai.md) | [Kiểm thử và triển khai](nop-bai/25521650_LeMinhNhutTan_KiemthuTrienkhai.pdf) |
| Xuyên suốt | [Bảng truy vết](truy-vet.md) | |

## Thay đổi yêu cầu

1. Viết phiếu thay đổi `docs/01-dac-ta/CR-xx.md`: lý do, nội dung, tác động.
2. Nhóm duyệt qua pull request.
3. Cập nhật SRS, tăng phiên bản, rồi mới sửa thiết kế, mã nguồn và test theo bảng truy vết.

## Bản nộp bài

`docs/nop-bai/` có file Word và PDF tạo từ hai file Markdown ở bước 5 và 6. Đây là bản đã nộp ngày 29/12/2026, giữ nguyên. Lỗi ngày trong CSV mà bản này ghi là còn lại đã được sửa sau khi nộp (BUG-08 trong [tài liệu kiểm thử](05-kiem-thu/kiem-thu.md)).
