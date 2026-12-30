# Mô hình hóa hệ thống (UML)

[Mục lục tài liệu](../README.md) · [Bảng truy vết](../truy-vet.md)

Nguồn: [`system_modeling.pdf`](../nop-bai/system_modeling.pdf). Năm sơ đồ được viết lại bằng Mermaid để xem trực tiếp trên GitHub và so sánh thay đổi bằng git. Bản PDF bị mất nhãn `<<include>>` và `<<use>>` trên đường nối; ở đây đã ghi lại.

Mermaid không có ký hiệu use case và swimlane, nên use case dùng khung bo tròn và swimlane dùng `subgraph`.

## 1. Use case

```mermaid
flowchart LR
    TN([Nhân viên tiếp nhận])
    TT([Nhân viên thanh toán])
    QL([Quản lý])
    subgraph S[Hệ thống Quản lý Tiệc cưới]
        F01(F01 Tiếp nhận và quản lý sảnh)
        F02(F02 Nhận đặt tiệc cưới)
        F03(F03 Tra cứu tiệc cưới)
        F04(F04 Lập hóa đơn thanh toán)
        F05(F05 Lập báo cáo tháng)
        F06(F06 Thay đổi quy định)
        F04 -. include .-> F03
    end
    TN --- F01
    TN --- F02
    TN --- F03
    TT --- F03
    TT --- F04
    QL --- F05
    QL --- F06
    QL -->|kế thừa| TN
    QL -->|kế thừa| TT
```

SRS v1.4 thêm đăng nhập làm điều kiện trước của mọi use case (CR-01), không vẽ thành use case riêng.

## 2. Hoạt động

Sơ đồ năm giai đoạn của bản PDF được tách làm ba cho dễ đọc.

### 2.1. Đặt tiệc (F02)

```mermaid
flowchart TD
    subgraph TN[Nhân viên tiếp nhận]
        A([Bắt đầu]) --> B[Nhập khách, ngày, ca, sảnh]
        D[Nhập số bàn, cọc, món ăn, dịch vụ]
    end
    subgraph HT[Hệ thống]
        C{Sảnh trống? QĐ2}
        E{Đủ sức chứa, đủ giá tối thiểu QĐ1,<br/>dữ liệu hợp lệ?}
        G[Lưu phiếu BM2 và giữ lịch sảnh]
        H([Kết thúc])
    end
    B --> C
    C -->|Trùng lịch| B
    C -->|Trống| D
    D --> E
    E -->|Không| D
    E -->|Có| G --> H
```

### 2.2. Tra cứu và lập hóa đơn (F03, F04)

```mermaid
flowchart TD
    subgraph TT[Nhân viên thanh toán]
        A([Bắt đầu]) --> B[Nhập tiêu chí tra cứu]
        D[Chọn phiếu, nhập ngày thanh toán]
        J[Xem và xác nhận]
    end
    subgraph HT[Hệ thống]
        C{Có kết quả?}
        E[Lấy giá dịch vụ đã ghi lúc đặt]
        F{Trễ hạn và đang bật phạt? QĐ4}
        G[Tính tiền phạt]
        I[Tính tổng, cọc, còn lại]
        K[Lưu hóa đơn BM4]
        L([Kết thúc])
    end
    B --> C
    C -->|Không| B
    C -->|Có BM3| D --> E --> F
    F -->|Có| G --> I
    F -->|Không| I
    I --> J --> K --> L
```

### 2.3. Quy định, sảnh và báo cáo (F06, F01, F05)

```mermaid
flowchart TD
    subgraph QL[Quản lý]
        A([Bắt đầu]) --> B{Cần cập nhật quy định?}
        C[Sửa loại sảnh, ca, món, dịch vụ, phạt]
        M[Chọn tháng, năm]
    end
    subgraph TN[Nhân viên tiếp nhận]
        F[Nhập thông tin sảnh]
    end
    subgraph HT[Hệ thống]
        D{Hợp lệ?}
        E[Lưu, chỉ áp dụng giao dịch sau]
        G{Hợp lệ?}
        H[Lưu sảnh, cập nhật BM1]
        N[Tổng hợp BM5 từ hóa đơn, chỉ đọc]
        P([Kết thúc])
    end
    B -->|Có| C --> D
    D -->|Không| C
    D -->|Có| E --> F
    B -->|Không| F
    F --> G
    G -->|Không| F
    G -->|Có| H --> M --> N --> P
```

## 3. Lớp

```mermaid
classDiagram
    class LoaiSanh {
        +tenLoaiSanh
        +donGiaBanToiThieu
        +capNhatQuyDinhGia()
    }
    class Sanh {
        +tenSanh
        +soLuongBanToiDa
        +ghiChu
        +kiemTraSucChua(soBan)
    }
    class CaTiec {
        +tenCa
        +gio
        +capNhatCaTiec()
    }
    class ThamSoQuyDinh {
        +apDungPhatTre
        +tiLePhatMoiNgay
        +capNhatCauHinhPhat()
    }
    class MonAn {
        +tenMonAn
        +donGia
        +ghiChu
    }
    class DichVu {
        +tenDichVu
        +donGia
    }
    class PhieuDatTiec {
        +tenChuRe
        +tenCoDau
        +dienThoai
        +ngayToChuc
        +soLuongBan
        +soBanDuTru
        +donGiaBan
        +tienDatCoc
        +lapPhieuDatTiec()
        +kiemTraTrungLich()
        +traCuuTiecCuoi()
    }
    class ChiTietMonAn {
        +donGiaLucDat
        +ghiChu
    }
    class ChiTietDichVu {
        +soLuong
        +donGiaLucDat
        +tinhThanhTien()
    }
    class HoaDon {
        +ngayThanhToan
        +tongTienBan
        +tongTienDichVu
        +tongHoaDon
        +tienPhat
        +conLai
        +tinhTienPhat()
    }
    class BaoCaoThang {
        +thang
        +nam
        +tongDoanhThu
        +lapBaoCaoThang()
    }
    class ChiTietBaoCaoNgay {
        +ngay
        +soLuongTiecCuoi
        +doanhThu
        +tiLe
    }
    LoaiSanh "1" -- "0..*" Sanh
    Sanh "1" -- "0..*" PhieuDatTiec
    CaTiec "1" -- "0..*" PhieuDatTiec
    PhieuDatTiec "1" *-- "1..*" ChiTietMonAn
    PhieuDatTiec "1" *-- "0..*" ChiTietDichVu
    MonAn "1" -- "0..*" ChiTietMonAn
    DichVu "1" -- "0..*" ChiTietDichVu
    PhieuDatTiec "1" -- "0..1" HoaDon
    BaoCaoThang "1" *-- "0..31" ChiTietBaoCaoNgay
    HoaDon ..> ThamSoQuyDinh : use
    BaoCaoThang ..> HoaDon : use
```

Khác bản PDF ở hai điểm, để khớp với ERD và phần hiện thực:

- `Sanh` không có `donGiaBanToiThieu`, giá này lấy từ `LoaiSanh`.
- `BaoCaoThang` có thể có 0 dòng chi tiết (tháng không có hóa đơn) và chỉ đọc `HoaDon`, vì doanh thu ghi nhận theo hóa đơn (C06).

## 4. Tuần tự

Sơ đồ của bản PDF được tách theo chức năng. Tầng xử lý nghiệp vụ nằm trong main process của Electron.

### 4.1. Đặt tiệc (F02)

```mermaid
sequenceDiagram
    actor TN as Nhân viên tiếp nhận
    participant UI as Giao diện (renderer)
    participant BL as Xử lý nghiệp vụ (main)
    participant DB as PostgreSQL
    TN->>UI: Nhập BM2, chọn Lưu phiếu
    UI->>BL: bookings:create(phiếu)
    BL->>BL: Kiểm tra phiên, quyền, schema
    BL->>DB: Đọc sảnh, ca, giá món ăn, giá dịch vụ
    DB-->>BL: Dữ liệu hiện hành
    BL->>BL: Kiểm tra QĐ1, sức chứa, tiền cọc
    alt Hợp lệ
        BL->>DB: Thêm phiếu và chi tiết (một transaction)
        alt Trùng sảnh, ngày, ca
            DB-->>BL: Lỗi ràng buộc unique
            BL-->>UI: Sảnh đã có tiệc
        else Thành công
            DB-->>BL: Mã phiếu
            BL-->>UI: Đã lưu
        end
    else Không hợp lệ
        BL-->>UI: Lý do từ chối
    end
    UI-->>TN: Hiển thị kết quả
```

### 4.2. Lập hóa đơn (F04)

```mermaid
sequenceDiagram
    actor TT as Nhân viên thanh toán
    participant UI as Giao diện (renderer)
    participant BL as Xử lý nghiệp vụ (main)
    participant DB as PostgreSQL
    TT->>UI: Chọn phiếu, nhập ngày thanh toán
    UI->>BL: invoices:preview(phiếu, ngày)
    BL->>DB: Đọc phiếu, giá lúc đặt, quy định phạt
    DB-->>BL: Dữ liệu
    BL->>BL: Tính tiền theo QĐ4
    BL-->>UI: Các khoản tiền BM4
    TT->>UI: Xác nhận lưu
    UI->>BL: invoices:create(phiếu, ngày)
    BL->>BL: Tính lại, không nhận số tiền từ giao diện
    BL->>DB: Lưu hóa đơn (unique theo phiếu)
    BL-->>UI: Mã hóa đơn
```

### 4.3. Các chức năng còn lại

F01, F03, F05, F06 đi theo cùng một mẫu, chỉ khác kênh gọi:

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant UI as Giao diện (renderer)
    participant BL as Xử lý nghiệp vụ (main)
    participant DB as PostgreSQL
    U->>UI: Thao tác
    UI->>BL: Kênh IPC (halls:save, bookings:search, reports:monthly...)
    BL->>BL: Kiểm tra phiên, quyền, schema
    alt Hợp lệ
        BL->>DB: Đọc hoặc ghi
        DB-->>BL: Kết quả
        BL-->>UI: Dữ liệu
    else Không hợp lệ
        BL-->>UI: Thông báo lỗi, giữ nội dung đã nhập
    end
```

## 5. Trạng thái

### 5.1. Vòng đời một tiệc

```mermaid
stateDiagram-v2
    state "Đang lập phiếu" as DangLap
    state "Đã đặt (đã giữ chỗ)" as DaDat
    state "Đang lập hóa đơn" as LapHoaDon
    state "Đã thanh toán" as DaThanhToan
    state KiemTra <<choice>>
    [*] --> DangLap: Chọn F02
    DangLap --> KiemTra: Lưu phiếu
    KiemTra --> DaDat: [Sảnh trống, hợp lệ] / lưu BM2, khóa giá
    KiemTra --> DangLap: [Trùng lịch, sai dữ liệu] / báo lỗi
    DangLap --> [*]: Hủy
    DaDat --> LapHoaDon: Chọn F04
    LapHoaDon --> DaDat: Thoát, không lưu
    LapHoaDon --> DaThanhToan: [Đúng hạn hoặc tắt phạt] / lưu BM4
    LapHoaDon --> DaThanhToan: [Trễ và bật phạt] / cộng phạt, lưu BM4
    DaThanhToan --> [*]
```

### 5.2. Cấu hình và truy vấn

```mermaid
stateDiagram-v2
    state "Sẵn sàng" as SanSang
    state "Đang sửa (F01, F06)" as DangSua
    state "Đã lưu" as DaLuu
    state "Nhập tiêu chí (F03, F05)" as TieuChi
    state "Hiển thị kết quả, chỉ đọc" as KetQua
    [*] --> SanSang
    SanSang --> DangSua: Chọn F01 hoặc F06
    DangSua --> DangSua: [Không hợp lệ] / báo lỗi
    DangSua --> DaLuu: [Hợp lệ] / lưu, không hồi tố
    DangSua --> SanSang: Hủy
    DaLuu --> SanSang
    SanSang --> TieuChi: Chọn F03 hoặc F05
    TieuChi --> TieuChi: [Sai hoặc không có kết quả] / thông báo
    TieuChi --> KetQua: [Hợp lệ] / truy vấn
    KetQua --> SanSang: Đóng
    SanSang --> [*]: Đóng ứng dụng
```
