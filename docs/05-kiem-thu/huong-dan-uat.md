# Hướng dẫn thử chấp nhận (UAT)

[Mục lục tài liệu](../README.md) · [Bảng truy vết](../truy-vet.md)

Dành cho người thử 6 kịch bản ở mục 6.3 của [tài liệu kiểm thử](kiem-thu.md). Các con số dưới đây tính theo dữ liệu mẫu nạp ngày 29/12/2026.

Người thử tự ghi Đạt hoặc Không đạt, tên và ngày. Nếu Không đạt, ghi thêm màn hình và thông báo nhìn thấy. Không ghi thay cho người chưa thử.

## Chuẩn bị

1. Chạy ứng dụng theo mục "Chạy thử trên máy phát triển" trong [README](../../README.md#chạy-thử-trên-máy-phát-triển).
2. Tài khoản: `tiepnhan`, `thanhtoan`, `quanly`. Mật khẩu tương ứng là `SEED_PASSWORD_RECEPTION`, `SEED_PASSWORD_CASHIER`, `SEED_PASSWORD_MANAGER` trong file `.env`.
3. Đăng nhập lại sẽ mở trang đang xem trước đó, không nhất thiết là Trang chủ.
4. Làm theo đúng thứ tự dưới đây. UAT-05 bước 1 đến 3 làm trước UAT-04, vì sau UAT-04 không còn tiệc trễ hạn nào để xem tiền phạt.

## UAT-01: Thêm sảnh (`tiepnhan`)

1. Danh sách sảnh, Thêm sảnh: tên `Thiên Nga`, loại A, 30 bàn. Lưu.
2. Sửa sảnh đó thành 25 bàn. Lưu.

Cần thấy: `Thiên Nga` trong danh sách với 25 bàn.

## UAT-02: Nhận đặt tiệc (`tiepnhan`)

1. Nhận đặt tiệc: tự đặt tên chú rể, cô dâu; điện thoại `0912345678`; ngày 28/01/2027; ca Tối; sảnh Thiên Nga.
2. 10 bàn, 2 bàn dự trữ, cọc 5.000.000.
3. Chọn 6 món: Tôm sú hấp nước dừa, Gỏi ngó sen tôm thịt, Súp cua gà xé, Gà nướng mật ong, Lẩu thái hải sản, Chè khúc bạch.
4. Chọn 2 dịch vụ: MC dẫn chương trình, Bánh kem năm tầng. Lưu phiếu, rồi Lưu PDF.

Cần thấy: đơn giá bàn 1.180.000, tổng dự kiến 1.180.000 x 10 + 2.500.000 + 3.000.000 = **17.300.000**. File PDF mở được, đúng chữ tiếng Việt.

## UAT-03: Đặt trùng (`tiepnhan`)

1. Nhận đặt tiệc, chọn lại ngày 28/01/2027 và ca Tối.
2. Mở danh sách sảnh.

Cần thấy: Thiên Nga ghi "đã đặt" và không chọn được.

## UAT-05, bước 1 đến 3: Tắt và bật phạt (`quanly`)

1. Thay đổi quy định, Phạt trả trễ: bỏ chọn "Áp dụng phạt khi thanh toán trễ". Lưu quy định.
2. Lập hóa đơn, chọn tiệc của Phan Gia Phúc, ngày thanh toán 29/12/2026. Cần thấy tiền phạt 0. Không lưu hóa đơn.
3. Quay lại quy định, chọn lại ô đó, tỷ lệ 1. Lưu quy định.

## UAT-04: Lập hóa đơn trễ hạn (`thanhtoan`)

1. Tra cứu tiệc với số điện thoại `0900000005`. Cần thấy tiệc của Phan Gia Phúc ngày 25/12/2026.
2. Lập hóa đơn, ngày thanh toán 29/12/2026. Lưu hóa đơn.

Cần thấy:

| Mục | Tính tay | Số tiền |
| --- | --- | --- |
| Tổng hóa đơn | 1.900.000 x 30 + 5.000.000 + 5.500.000 + 800.000 | 68.300.000 |
| Tiền phạt | 68.300.000 x 1% x 4 ngày | 2.732.000 |
| Còn lại | 68.300.000 - 10.000.000 + 2.732.000 | 61.032.000 |

## UAT-05, bước 4 và 5: Báo cáo tháng (`quanly`)

4. Báo cáo tháng, tháng 12 năm 2026. Cần thấy 4 dòng, tổng doanh thu 248.400.000 (không gồm tiền phạt).
5. Xuất CSV và mở bằng Excel. Cần thấy chữ có dấu đúng và số liệu trùng màn hình. Cách hiện ngày tùy vùng của Windows, ví dụ 8/12/2026 hoặc 12/8/2026 cho ngày 8 tháng 12.

## UAT-06: Đổi mật khẩu (`quanly`)

1. Đổi mật khẩu sang một mật khẩu mới từ 8 ký tự. Cần thấy "Đã đổi mật khẩu". Bấm Đóng rồi Đăng xuất.
2. Đăng nhập bằng mật khẩu cũ. Cần bị từ chối.
3. Đăng nhập bằng mật khẩu mới. Cần vào được.
4. Đổi lại mật khẩu cũ để người sau thử tiếp.
