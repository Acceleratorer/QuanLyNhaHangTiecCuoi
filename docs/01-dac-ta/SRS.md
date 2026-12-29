# Đặc tả yêu cầu phần mềm: Quản lý tiệc cưới

| Thuộc tính | Nội dung |
| --- | --- |
| Mã tài liệu | QLTC-SRS-01 |
| Phiên bản | 1.3 |
| Ngày cập nhật | 23/10/2026 |
| Nguồn | [`SRS_Spec.pdf`](../../SRS_Spec.pdf), chuyển sang Markdown để theo dõi thay đổi bằng git |

Bản này giữ đủ nội dung yêu cầu của file PDF. Không chép lại: bảng ký duyệt, Phụ lục A (nhật ký review), Phụ lục B (prompt sinh SRS), Phụ lục C (checklist) và hình minh họa luồng. Các phần đó xem trong PDF.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
| --- | --- | --- |
| 1.0 | 16/10/2026 | Khởi tạo SRS, đủ F01-F06 và BM1-BM5 |
| 1.1 | 22/10/2026 | Cập nhật luồng F03/F05; thêm review và đánh giá AI |
| 1.2 | 22/10/2026 | Bổ sung danh sách nhóm, cập nhật định dạng |
| 1.3 | 23/10/2026 | Tiếp thu review 3 thành viên; chuẩn hóa 2.1-2.3, NFR, Phụ lục A/C, mục 4.2 |

## 1. Giới thiệu chung

### 1.1. Mục đích

Đặc tả mục tiêu, phạm vi, luồng xử lý, điều kiện nghiệp vụ, biểu mẫu và đầu ra của hệ thống Quản lý tiệc cưới; là cơ sở cho phân tích, thiết kế, lập trình, kiểm thử và nghiệm thu đồ án.

### 1.3. Thuật ngữ

| Viết tắt | Nghĩa |
| --- | --- |
| STT | Số thứ tự |
| HĐ | Hóa đơn |
| QĐ | Quy định nghiệp vụ |
| BM | Biểu mẫu nghiệp vụ |

### 1.4. Tài liệu tham khảo

- Danh sách đề tài môn học SE104, đề tài Quản lý tiệc cưới.
- `DTYC_Template`: mẫu đặc tả yêu cầu của môn học.

## 2. Mô tả tổng thể

### 2.1. Mô hình tổng thể

| Tầng | Trách nhiệm | Dữ liệu |
| --- | --- | --- |
| Giao diện | Hiển thị BM1-BM5, F06; tiếp nhận thao tác, hiển thị kết quả | Vào: sảnh, đặt tiệc, tiêu chí tra cứu, hóa đơn, tham số quy định |
| Xử lý nghiệp vụ | Kiểm tra giá sảnh, lịch đặt, thành tiền, báo cáo và tham số theo QĐ1, QĐ2, QĐ4, QĐ6 | Ra: danh sách sảnh, phiếu đặt, danh sách tiệc, hóa đơn, báo cáo |
| Lưu trữ dữ liệu | Lưu và truy xuất danh mục, phiếu đặt, chứng từ | Dữ liệu phục vụ F01-F06 |

### 2.2. Danh sách chức năng và phạm vi

| Mã | Chức năng | Biểu mẫu, quy định | Kết quả chính |
| --- | --- | --- | --- |
| F01 | Tiếp nhận và quản lý sảnh | BM1, QĐ1 | Danh sách sảnh, loại sảnh, số bàn tối đa, đơn giá bàn tối thiểu |
| F02 | Nhận đặt tiệc cưới | BM2, QĐ2 | Phiếu đặt tiệc hợp lệ; sảnh, ngày, ca được giữ chỗ |
| F03 | Tra cứu tiệc cưới | BM3 | Danh sách tiệc phù hợp điều kiện tra cứu |
| F04 | Lập hóa đơn thanh toán | BM4, QĐ4 | Hóa đơn có tổng tiền, tiền cọc, còn lại và tiền phạt nếu áp dụng |
| F05 | Lập báo cáo tháng | BM5 | Số tiệc và doanh thu theo ngày trong tháng |
| F06 | Thay đổi quy định | QĐ6 | Cấu hình được cập nhật và áp dụng cho giao dịch tiếp theo |

Đăng nhập, quản lý nhân sự, đổi/hủy tiệc và tích hợp thanh toán không được tự thêm thành chức năng chính thức.

### 2.3. Người dùng (đề xuất)

| Vai trò | Quyền thao tác | Phạm vi |
| --- | --- | --- |
| Nhân viên tiếp nhận | Xem, thêm, sửa sảnh; tạo phiếu đặt tiệc; tra cứu tiệc | F01, F02, F03 |
| Nhân viên thanh toán | Tra cứu tiệc; xem chi tiết; lập và xem hóa đơn | F03, F04 |
| Quản lý | Mọi chức năng nghiệp vụ; xem báo cáo; thay đổi quy định | F01-F06 |

Vai trò là mô hình đề xuất để mô tả tác nhân, chưa phải cơ chế phân quyền kỹ thuật.

### 2.4. Ràng buộc

- **QĐ1**: 5 loại sảnh A/B/C/D/E, giá bàn tối thiểu 1.000.000 / 1.100.000 / 1.200.000 / 1.400.000 / 1.600.000 đồng.
- **QĐ2**: không đặt trùng sảnh, ngày và ca; 2 ca Trưa/Tối; 20 dịch vụ và 100 món ăn.
- **QĐ4**: giá dịch vụ theo phiếu đặt; ngày thanh toán chuẩn là ngày tiệc; trễ phạt 1%/ngày nếu bật.
- **QĐ6**: cập nhật loại sảnh, giá tối thiểu, ca tiệc, món ăn, dịch vụ và bật/tắt phạt.

## 3. Yêu cầu hệ thống

### 3.1. Yêu cầu chức năng

#### F01. Tiếp nhận và quản lý sảnh

| Thuộc tính | Mô tả |
| --- | --- |
| Tác nhân | Nhân viên tiếp nhận, quản lý |
| Điều kiện trước | Danh mục loại sảnh đã thiết lập; đang ở màn hình quản lý sảnh |
| Điều kiện sau | Sảnh hợp lệ được ghi nhận, danh sách được làm mới |
| Biểu mẫu BM1 | STT, Tên sảnh, Loại sảnh, Số lượng bàn tối đa, Đơn giá bàn tối thiểu, Ghi chú |

Luồng chính:

1. Mở chức năng quản lý sảnh. Hệ thống hiển thị danh sách theo BM1.
2. Chọn thêm hoặc sửa. Hệ thống hiển thị các trường thông tin.
3. Nhập tên, loại, số bàn tối đa, giá tối thiểu rồi lưu. Hệ thống kiểm tra trường bắt buộc và ngưỡng giá QĐ1.
4. Xác nhận. Hệ thống lưu và tải lại danh sách.

Luồng phụ:

- Thiếu trường bắt buộc: báo trường thiếu, không ghi.
- Đơn giá thấp hơn mức tối thiểu của loại sảnh: từ chối, nêu mức được phép.
- Hủy: bỏ thay đổi chưa lưu.

Cần xác nhận: mã sảnh, trùng tên, xóa sảnh.

#### F02. Nhận đặt tiệc cưới

| Thuộc tính | Mô tả |
| --- | --- |
| Tác nhân | Nhân viên tiếp nhận |
| Điều kiện trước | Đã có sảnh, ca, danh mục món ăn và dịch vụ |
| Điều kiện sau | Phiếu được lưu và chiếm lịch của sảnh tại ngày, ca đã chọn |
| Biểu mẫu BM2 | Tên chú rể, Tên cô dâu, Điện thoại, Ngày tổ chức, Ca, Sảnh, Tiền đặt cọc, Số lượng bàn, Số bàn dự trữ; bảng món ăn (STT, Món ăn, Đơn giá, Ghi chú); bảng dịch vụ (STT, Dịch vụ, Số lượng, Đơn giá) |

Luồng chính:

1. Mở chức năng. Hệ thống hiển thị BM2 và danh sách sảnh, món ăn, dịch vụ.
2. Nhập cô dâu, chú rể, điện thoại, ngày, ca, sảnh. Hệ thống kiểm tra trường bắt buộc và lịch sảnh.
3. Nhập số bàn, bàn dự trữ, tiền cọc. Hệ thống kiểm tra số, cảnh báo nếu vượt sức chứa.
4. Chọn món ăn, dịch vụ. Hệ thống hiển thị các dòng đã chọn.
5. Lưu phiếu. Hệ thống kiểm tra lại xung đột lịch rồi lưu phiếu và chi tiết.

Luồng phụ:

- Sảnh đã có tiệc cùng ngày, ca: không lưu, hướng dẫn chọn lại.
- Vượt sức chứa: yêu cầu giảm số bàn.
- Ngày không hợp lệ hoặc đã qua: yêu cầu chọn lại.
- Số lượng, đơn giá không hợp lệ: đánh dấu lỗi, không ghi.
- Hủy: không tạo phiếu.

Cần xác nhận: cách tính cọc, bàn dự trữ, đổi/hủy tiệc.

#### F03. Tra cứu tiệc cưới

| Thuộc tính | Mô tả |
| --- | --- |
| Tác nhân | Nhân viên tiếp nhận, nhân viên thanh toán, quản lý |
| Điều kiện sau | Danh sách phù hợp được hiển thị; dữ liệu không thay đổi |
| Biểu mẫu BM3 | STT, Tên chú rể, Tên cô dâu, Sảnh, Ngày, Giờ/Ca, Số lượng bàn |

Luồng chính: mở tra cứu, nhập tiêu chí tên, ngày, sảnh hoặc ca, tìm kiếm, chọn một tiệc để xem chi tiết.

Luồng phụ:

- Không có kết quả: thông báo không tìm thấy.
- Ngày không hợp lệ: yêu cầu nhập lại.
- Không nhập tiêu chí: cần xác nhận hành vi mặc định.

#### F04. Lập hóa đơn thanh toán

| Thuộc tính | Mô tả |
| --- | --- |
| Tác nhân | Nhân viên thanh toán |
| Điều kiện trước | Có phiếu đặt hợp lệ và đơn giá dịch vụ đã ghi khi đặt |
| Điều kiện sau | Hóa đơn được lập; mức phạt nếu có tuân QĐ4 và cấu hình QĐ6 |
| Biểu mẫu BM4 | Tên chú rể, Tên cô dâu, Ngày thanh toán, Số lượng bàn, Đơn giá bàn, Tổng tiền bàn; bảng dịch vụ (STT, Dịch vụ, Số lượng, Đơn giá, Thành tiền); Tổng tiền dịch vụ, Tổng tiền hóa đơn, Tiền đặt cọc, Tiền phạt, Còn lại |

Luồng chính:

1. Chọn phiếu đặt tiệc. Hệ thống lấy người đặt, số bàn, tiền cọc và giá dịch vụ từ phiếu.
2. Nhập ngày thanh toán. Hệ thống so với ngày tiệc và cấu hình phạt.
3. Xem các khoản rồi xác nhận lưu. Hệ thống lưu hóa đơn.

Luồng phụ:

- Không có phiếu phù hợp: thông báo.
- Thiếu giá dịch vụ trong phiếu: báo thiếu, không lấy giá hiện tại.
- Trễ và phạt đang bật: áp dụng 1%/ngày.
- Phạt đang tắt: không cộng phạt.

Cần xác nhận: cơ sở tính phạt, cách đếm ngày, tiền món ăn.

#### F05. Lập báo cáo tháng

| Thuộc tính | Mô tả |
| --- | --- |
| Tác nhân | Quản lý |
| Điều kiện sau | BM5 được hiển thị; chứng từ gốc không đổi |
| Biểu mẫu BM5 | Tháng, Tổng doanh thu; bảng STT, Ngày, Số lượng tiệc cưới, Doanh thu, Tỉ lệ |

Luồng chính: chọn tháng, năm; hệ thống kiểm tra kỳ, tổng hợp số tiệc và doanh thu theo ngày; hiển thị BM5.

Luồng phụ: tháng, năm sai thì yêu cầu chọn lại; kỳ không có dữ liệu thì hiển thị số 0.

Cần xác nhận: ngày ghi nhận doanh thu, tiệc chưa có hóa đơn, tỉ lệ khi mẫu số bằng 0.

#### F06. Thay đổi quy định

| Thuộc tính | Mô tả |
| --- | --- |
| Tác nhân | Quản lý |
| Điều kiện sau | Tham số hợp lệ được lưu và dùng cho giao dịch tiếp theo |

| Nhóm | Nội dung | Thao tác |
| --- | --- | --- |
| Loại sảnh (QĐ1) | Loại và giá bàn tối thiểu | Thêm, sửa, bớt |
| Ca (QĐ2) | Danh mục ca | Cập nhật |
| Dịch vụ, món ăn (QĐ2) | Danh mục và đơn giá | Cập nhật |
| Phạt trễ (QĐ4) | Sử dụng hoặc không sử dụng | Bật, tắt |

Luồng phụ: giá trị sai thì từ chối và nêu lý do; danh mục đang được dùng thì kiểm tra chính sách trước khi xử lý; hủy thì không áp dụng.

### 3.2. Yêu cầu phi chức năng

| Nhóm | Yêu cầu cần làm rõ |
| --- | --- |
| Hiệu năng | Thời gian phản hồi tìm kiếm, lưu phiếu, lập báo cáo; số người dùng đồng thời |
| Bảo mật | Cơ chế xác thực, phân quyền và bảo vệ thông tin liên hệ khách hàng |
| Dữ liệu | Sao lưu, khôi phục, toàn vẹn lịch đặt tiệc và lưu trữ chứng từ |
| Triển khai | Nền tảng ứng dụng, CSDL, hệ điều hành và hạ tầng |

## 4. Thông tin hỗ trợ

### 4.2. Các điểm cần xác nhận trước khi triển khai

| ID | Vấn đề | Liên quan |
| --- | --- | --- |
| C01 | Mã sảnh, mã phiếu đặt tiệc, quy tắc trùng tên và xóa sảnh | F01, F02 |
| C02 | Cho phép đổi ngày, đổi ca, sửa/hủy phiếu đã lưu? Phí đổi/hủy? | F02 |
| C03 | Tiền cọc tối thiểu, bàn dự trữ và tổng sức chứa tính thế nào? | F02 |
| C04 | Phạt trễ 1%/ngày tính trên khoản nào, cách đếm ngày và làm tròn? | F04 |
| C05 | Tiền món ăn tính riêng hay nằm trong giá bàn? | F02, F04 |
| C06 | Doanh thu tính theo ngày tiệc hay ngày thanh toán? Tiệc chưa có hóa đơn? | F05 |
| C07 | Tỉ lệ doanh thu và xử lý doanh thu tháng bằng 0? | F05 |
| C08 | Hiệu lực cấu hình đối với giao dịch đã phát sinh? | F06 |
| C09 | Chỉ tiêu bảo mật, hiệu năng, lưu trữ, sao lưu | Chung |
| C10 | Danh sách vai trò và quyền chi tiết, có cần xác thực? | Chung |

Trong bản 1.3, trạng thái "Đã xác nhận" chỉ có nghĩa nhóm đồng ý các vấn đề này cần được làm rõ, chưa phải đã chốt giải pháp.
