# Tài liệu Quản lý nhà hàng tiệc cưới

[Trang chủ dự án](../README.md) · [Tra cứu theo chức năng](truy-vet.md) · [Bản đã nộp](nop-bai/README.md) · [Chạy thử ứng dụng](../README.md#chạy-thử-trên-máy-phát-triển)

## Tài liệu theo giai đoạn

| Giai đoạn | Tài liệu | Tra cứu nhanh |
| --- | --- | --- |
| 01. Đặc tả | [SRS v1.4](01-dac-ta/SRS.md) · [Phiếu thay đổi CR-01](01-dac-ta/CR-01.md) | [Quyền của từng vai trò](01-dac-ta/SRS.md#23-người-dùng) · [Quyết định C01–C10](01-dac-ta/SRS.md#42-quyết-định-cho-các-điểm-c01-c10) |
| 02. Mô hình hóa | [Sơ đồ UML](02-mo-hinh/mo-hinh-uml.md) | [Use case](02-mo-hinh/mo-hinh-uml.md#1-use-case) · [Hoạt động](02-mo-hinh/mo-hinh-uml.md#2-hoạt-động) · [Lớp](02-mo-hinh/mo-hinh-uml.md#3-lớp) · [Tuần tự](02-mo-hinh/mo-hinh-uml.md#4-tuần-tự) · [Trạng thái](02-mo-hinh/mo-hinh-uml.md#5-trạng-thái) |
| 03. Thiết kế | [Kiến trúc](03-thiet-ke/kien-truc.md) · [Công nghệ](03-thiet-ke/cong-nghe.md) · [Cấu trúc ứng dụng](03-thiet-ke/cau-truc.md) · [Dữ liệu](03-thiet-ke/du-lieu.md) | [Kênh IPC](03-thiet-ke/cau-truc.md#kênh-ipc) · [Tên bảng theo ERD và Prisma](03-thiet-ke/du-lieu.md#3-đối-chiếu-tên) |
| 04. Hiện thực | [Quy ước lập trình](04-hien-thuc/coding-guideline.md) · [Nhật ký sử dụng AI](04-hien-thuc/nhat-ky-ai.md) | [Mã nguồn theo chức năng](truy-vet.md#mã-nguồn-và-kiểm-thử) |
| 05. Kiểm thử | [Kế hoạch và kết quả](05-kiem-thu/kiem-thu.md) · [Danh sách test case](05-kiem-thu/test-cases.md) · [Hướng dẫn nghiệm thu](05-kiem-thu/huong-dan-uat.md) | [Cách chạy lại](05-kiem-thu/kiem-thu.md#32-cách-chạy-lại) · [Ảnh giao diện](images/) |
| 06. Triển khai | [Hướng dẫn triển khai](06-trien-khai/trien-khai.md) | [Máy chủ](06-trien-khai/trien-khai.md#2-cài-đặt-máy-chủ) · [Máy trạm](06-trien-khai/trien-khai.md#3-cài-đặt-máy-trạm) · [Sao lưu và khôi phục](06-trien-khai/trien-khai.md#4-sao-lưu-và-khôi-phục) |

## Chọn đúng phiên bản

- Khi kiểm tra **yêu cầu nghiệp vụ**, nhóm dùng [SRS v1.4](01-dac-ta/SRS.md). [SRS v1.3 đã nộp](nop-bai/SRS_Spec.pdf) là mốc đối chiếu. [CR-01](01-dac-ta/CR-01.md) ghi các thay đổi giữa hai bản.
- Khi cài **cơ sở dữ liệu** cho ứng dụng, chạy `pnpm db:migrate` theo [hướng dẫn chạy thử](../README.md#chạy-thử-trên-máy-phát-triển). [Schema Prisma](../prisma/schema.prisma) và [các migration](../prisma/migrations/) mô tả CSDL của ứng dụng. [Database_ERD.sql](03-thiet-ke/Database_ERD.sql) là script độc lập để đối chiếu [bản ERD đã nộp](nop-bai/Database_ERD.pdf) trong một schema trống.
- Thư mục [**Bản đã nộp**](nop-bai/README.md) lưu các tệp PDF và Word theo từng lần nộp. Khi có thay đổi, cập nhật tài liệu Markdown của giai đoạn tương ứng và giữ nguyên bản đã nộp.

## Khi yêu cầu thay đổi

1. Ghi lý do, nội dung và tác động vào `docs/01-dac-ta/CR-xx.md` theo mẫu [CR-01](01-dac-ta/CR-01.md).
2. Nhóm xem xét và duyệt phiếu qua pull request.
3. Tăng phiên bản SRS, rồi cập nhật thiết kế, mã nguồn và kiểm thử theo [bảng truy vết](truy-vet.md).
