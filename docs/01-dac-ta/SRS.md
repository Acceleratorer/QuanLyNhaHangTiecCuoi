# Đặc tả yêu cầu phần mềm: Quản lý tiệc cưới

[Mục lục tài liệu](../README.md) · [Bảng truy vết](../truy-vet.md)

| Thuộc tính | Nội dung |
| --- | --- |
| Mã tài liệu | QLTC-SRS-01 |
| Phiên bản | 1.4 |
| Ngày cập nhật | 29/12/2026 |
| Tình trạng | Chờ cả nhóm duyệt qua pull request |
| Nguồn | [`SRS_Spec.pdf`](../nop-bai/SRS_Spec.pdf), chuyển sang Markdown để theo dõi thay đổi bằng git |

Phần khác với bản PDF v1.3 đến từ [CR-01](CR-01.md). Xem thay đổi: `git log -p docs/01-dac-ta/SRS.md`.

Bản này giữ đủ nội dung yêu cầu của file PDF. Không chép lại: bảng ký duyệt, Phụ lục A (nhật ký review), Phụ lục B (prompt sinh SRS), Phụ lục C (checklist) và hình minh họa luồng. Các phần đó xem trong PDF.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
| --- | --- | --- |
| 1.0 | 16/10/2026 | Khởi tạo SRS, đủ F01-F06 và BM1-BM5 |
| 1.1 | 22/10/2026 | Cập nhật luồng F03/F05; thêm review và đánh giá AI |
| 1.2 | 22/10/2026 | Bổ sung danh sách nhóm, cập nhật định dạng |
| 1.3 | 23/10/2026 | Tiếp thu review 3 thành viên; chuẩn hóa 2.1-2.3, NFR, Phụ lục A/C, mục 4.2 |
| 1.4 | 29/12/2026 | CR-01: thêm đăng nhập và phân quyền, chốt C01-C10, lượng hóa yêu cầu phi chức năng |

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

Đăng nhập là điều kiện trước của mọi chức năng (CR-01). Quản lý nhân sự, đổi/hủy tiệc và tích hợp cổng thanh toán nằm ngoài phạm vi.

### 2.3. Người dùng

| Vai trò | Quyền thao tác | Phạm vi |
| --- | --- | --- |
| Nhân viên tiếp nhận | Xem, thêm, sửa sảnh; tạo phiếu đặt tiệc; tra cứu tiệc | F01, F02, F03 |
| Nhân viên thanh toán | Tra cứu tiệc; xem chi tiết; lập và xem hóa đơn | F03, F04 |
| Quản lý | Mọi chức năng nghiệp vụ; xem báo cáo; thay đổi quy định | F01-F06 |

Mỗi người dùng có một tài khoản và một vai trò. Hệ thống kiểm tra quyền ở tầng xử lý nghiệp vụ cho từng thao tác, không chỉ ẩn menu.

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
3. Nhập tên, loại, số bàn tối đa, ghi chú rồi lưu. Hệ thống kiểm tra trường bắt buộc. Đơn giá bàn tối thiểu hiển thị theo loại sảnh, không nhập riêng.
4. Xác nhận. Hệ thống lưu và tải lại danh sách.

Luồng phụ:

- Thiếu trường bắt buộc: báo trường thiếu, không ghi.
- Trùng tên sảnh: từ chối.
- Xóa sảnh đã có tiệc: chuyển sang ngừng sử dụng, phiếu cũ vẫn xem được.
- Hủy: bỏ thay đổi chưa lưu.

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
5. Khi lưu, hệ thống kiểm tra lại lịch, tên sảnh, tên và giờ ca, tên và đơn giá từng món ăn, dịch vụ. Phiếu giữ các thông tin này tại thời điểm đặt.

Luồng phụ:

- Cùng sảnh, cùng ngày, hệ thống báo bận nếu trùng mã ca hoặc giao với khoảng giờ đã lưu trên phiếu khác. Hai ca có thể nối tiếp nhau đúng giờ giao ca.
- Nếu thông tin đã hiển thị thay đổi, hệ thống dừng lưu, tải lại danh mục và cập nhật tổng dự kiến. Nhân viên kiểm tra rồi bấm **Lưu phiếu** lần nữa. Món hoặc dịch vụ ngừng cung cấp cần được bỏ khỏi phiếu trước khi lưu.
- Vượt sức chứa: yêu cầu giảm số bàn.
- Đơn giá bàn (tổng giá các món đã chọn) thấp hơn mức tối thiểu của loại sảnh: từ chối, nêu mức được phép.
- Tiền cọc vượt tổng dự kiến: từ chối.
- Ngày không hợp lệ hoặc đã qua: yêu cầu chọn lại.
- Số lượng, đơn giá không hợp lệ: đánh dấu lỗi, không ghi.
- Hủy: không tạo phiếu.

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
- Không nhập tiêu chí: hiển thị các tiệc mới nhất, tối đa 200 dòng.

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
3. Xem các khoản rồi xác nhận lưu. Hệ thống lưu hóa đơn. Nếu quy định phạt thay đổi từ lúc xem trước, hệ thống yêu cầu xem và xác nhận lại.

Luồng phụ:

- Không có phiếu phù hợp: thông báo.
- Thiếu giá dịch vụ trong phiếu: báo thiếu, không lấy giá hiện tại.
- Trễ và phạt đang bật: áp dụng 1%/ngày.
- Phạt đang tắt: không cộng phạt.
- Tiệc đã có hóa đơn: từ chối lập lần hai.
- Ngày thanh toán sau hôm nay hoặc trước ngày đặt: từ chối.

Công thức:

```text
tổng tiền bàn    = số lượng bàn x đơn giá bàn
tổng dịch vụ     = tổng (số lượng x đơn giá lúc đặt)
tổng hóa đơn     = tổng tiền bàn + tổng dịch vụ
số ngày trễ      = max(0, ngày thanh toán - ngày tiệc)
tiền phạt        = làm tròn(tổng hóa đơn x tỷ lệ phạt % x số ngày trễ), bằng 0 nếu tắt phạt
còn lại          = tổng hóa đơn - tiền cọc + tiền phạt
```

#### F05. Lập báo cáo tháng

| Thuộc tính | Mô tả |
| --- | --- |
| Tác nhân | Quản lý |
| Điều kiện sau | BM5 được hiển thị; chứng từ gốc không đổi |
| Biểu mẫu BM5 | Tháng, Tổng doanh thu; bảng STT, Ngày, Số lượng tiệc cưới, Doanh thu, Tỉ lệ |

Mỗi lần bấm **Lập báo cáo**, hệ thống đọc lại hóa đơn và tổng hợp số tiệc, doanh thu theo ngày, kể cả khi giữ nguyên tháng và năm. Bản xuất CSV và PDF dùng kết quả vừa hiển thị.

Luồng phụ: tháng, năm sai thì yêu cầu chọn lại; kỳ không có dữ liệu thì hiển thị số 0.

Doanh thu là tổng hóa đơn không gồm tiền phạt, ghi nhận theo ngày thanh toán. Tiệc chưa có hóa đơn không tính vào báo cáo. Tỉ lệ = doanh thu ngày / tổng doanh thu tháng x 100%, bằng 0 khi tổng bằng 0.

#### F06. Thay đổi quy định

| Thuộc tính | Mô tả |
| --- | --- |
| Tác nhân | Quản lý |
| Điều kiện sau | Tham số hợp lệ được lưu và dùng cho giao dịch tiếp theo |

| Nhóm | Nội dung | Thao tác |
| --- | --- | --- |
| Loại sảnh (QĐ1) | Loại và giá bàn tối thiểu | Thêm, sửa, bớt |
| Ca (QĐ2) | Giờ bắt đầu và kết thúc trong ngày, dạng `HH:mm - HH:mm` | Khi thêm, sửa hoặc dùng lại ca, giờ kết thúc phải sau giờ bắt đầu và khoảng giờ không được giao với ca đang dùng khác |
| Dịch vụ, món ăn (QĐ2) | Danh mục và đơn giá | Cập nhật |
| Phạt trễ (QĐ4) | Sử dụng hoặc không sử dụng; tỷ lệ mỗi ngày | Bật, tắt, cập nhật |

Luồng phụ: giá trị sai thì từ chối và nêu lý do; danh mục đã dùng trong phiếu thì ngừng sử dụng thay vì xóa; hủy thì không áp dụng. Thay đổi không ảnh hưởng phiếu và hóa đơn đã lập. Không ngừng loại sảnh khi còn sảnh đang sử dụng thuộc loại đó; cần chuyển các sảnh sang loại khác trước. Phiếu cũ giữ tên và loại sảnh, tên và giờ ca, tên và đơn giá món ăn, dịch vụ. Hóa đơn lập sau khi đổi danh mục dùng thông tin đã lưu trên phiếu.

### 3.2. Yêu cầu phi chức năng

| Mã | Nhóm | Yêu cầu |
| --- | --- | --- |
| NFR-01 | Hiệu năng | Tra cứu dưới 1 giây ở phân vị 95 với 10.000 tiệc |
| NFR-02 | Hiệu năng | Lập báo cáo tháng dưới 3 giây ở phân vị 95 với 10.000 tiệc |
| NFR-03 | Hiệu năng | 10 máy trạm làm việc đồng thời không gây lỗi hệ thống |
| NFR-04 | Bảo mật | Phải đăng nhập; quyền kiểm tra ở tầng nghiệp vụ; mật khẩu băm có salt; khóa 1 phút sau 5 lần sai |
| NFR-05 | Bảo mật | Thông tin kết nối CSDL trên máy trạm được mã hóa |
| NFR-06 | Toàn vẹn | Hai máy cùng đặt một sảnh, ngày, ca thì chỉ một phiếu được lưu |
| NFR-07 | Toàn vẹn | Lỗi giữa chừng không để lại phiếu hoặc hóa đơn dở dang |
| NFR-08 | Phục hồi | Mất kết nối CSDL thì báo rõ và dùng tiếp được khi có lại kết nối |
| NFR-09 | Phục hồi | Sao lưu hằng ngày, khôi phục được từ bản sao lưu |
| NFR-10 | Triển khai | Máy trạm Windows 10 trở lên (64 bit); một máy chủ PostgreSQL 17 trong mạng nội bộ |
| NFR-11 | Sử dụng | Giao diện tiếng Việt, tiền hiển thị dạng 1.250.000 ₫, ngày dạng 29/12/2026 |

## 4. Thông tin hỗ trợ

### 4.2. Quyết định cho các điểm C01-C10

| ID | Vấn đề | Quyết định |
| --- | --- | --- |
| C01 | Mã, trùng tên, xóa sảnh | Mã tăng tự động, hiển thị dạng PDT00001 và HD00001. Tên sảnh không trùng. Sảnh đã có tiệc thì ngừng sử dụng, chưa có thì xóa hẳn |
| C02 | Đổi, sửa, hủy phiếu đã lưu | Ngoài phạm vi, phiếu đã lưu chỉ đọc |
| C03 | Cọc, bàn dự trữ, sức chứa | Cọc từ 0 đến tổng dự kiến. Bàn đặt cộng bàn dự trữ không vượt sức chứa. Bàn dự trữ không tính tiền |
| C04 | Cách tính phạt | Tổng hóa đơn x tỷ lệ x số ngày dương lịch trễ, không cộng dồn, làm tròn đến đồng. Theo trigger `TinhPhatTraTre` trong [`Database_ERD.sql`](../03-thiet-ke/Database_ERD.sql) |
| C05 | Tiền món ăn | Đơn giá bàn bằng tổng giá các món đã chọn cho một bàn, phải đạt mức tối thiểu của loại sảnh |
| C06 | Ghi nhận doanh thu | Theo ngày thanh toán, chỉ tính tiệc đã có hóa đơn, không gồm tiền phạt |
| C07 | Tỉ lệ khi doanh thu bằng 0 | Bằng 0 |
| C08 | Hiệu lực quy định mới | Không hồi tố. Phiếu và hóa đơn giữ giá tại thời điểm lập |
| C09 | Chỉ tiêu phi chức năng | Bảng NFR ở mục 3.2 |
| C10 | Vai trò, xác thực | Ba vai trò ở mục 2.3, bắt buộc đăng nhập |

QĐ2 nêu 100 món ăn và 20 dịch vụ: đây là dữ liệu ban đầu, không phải giới hạn trên, vì QĐ6 cho phép cập nhật hai danh mục này.
