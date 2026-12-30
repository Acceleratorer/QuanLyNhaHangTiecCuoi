// Dữ liệu ban đầu: quy định, 5 loại sảnh, 2 ca, 100 món ăn, 20 dịch vụ, 3 tài khoản và dữ liệu demo tùy chọn.
// Chạy lại nhiều lần an toàn: phần nào đã có thì bỏ qua, không ghi đè cấu hình người dùng đã sửa.
import { toDate, toIso, type Db } from '../src/main/lib/db'
import { hashPassword } from '../src/main/lib/password'
import { calculateInvoice, todayInVietnam } from '../src/shared/rules'

const HALL_TYPES = [
  ['A', 1_000_000],
  ['B', 1_100_000],
  ['C', 1_200_000],
  ['D', 1_400_000],
  ['E', 1_600_000]
] as const

const HALLS = [
  ['Hướng Dương', 'A', 20],
  ['Cẩm Tú', 'A', 25],
  ['Mẫu Đơn', 'B', 30],
  ['Hoa Hồng', 'B', 35],
  ['Lan Anh', 'C', 40],
  ['Bách Hợp', 'C', 45],
  ['Kim Cương', 'D', 60],
  ['Hoàng Gia', 'E', 80]
] as const

/** Đơn giá tính cho một bàn, đơn vị nghìn đồng. */
const DISHES =
  `Gỏi ngó sen tôm thịt:140|Gỏi bò bóp thấu:160|Gỏi củ hủ dừa tôm thịt:150|Gỏi xoài khô bò:120|Gỏi bưởi hải sản:170
Gỏi cuốn tôm thịt:110|Chả giò hải sản:130|Chả giò rế:110|Chả mực Hạ Long:190|Nem nướng Nha Trang:150
Súp cua gà xé:120|Súp măng tây cua:140|Súp hải sản tóc tiên:150|Súp bào ngư vi cá chay:220|Súp gà ngô non:100
Súp bong bóng cá:180|Tôm sú hấp nước dừa:260|Tôm sú rang muối:260|Tôm càng nướng phô mai:320|Tôm chiên cốm xanh:210
Tôm sú sốt trứng muối:270|Tôm hùm nướng bơ tỏi:850|Mực chiên giòn:190|Mực hấp gừng hành:180|Mực nhồi thịt sốt cà:200
Mực xào sa tế:185|Bạch tuộc nướng muối ớt:210|Cua rang me:380|Cua hấp bia:360|Ghẹ hấp sả:340
Sò điệp nướng mỡ hành:230|Hàu nướng phô mai:220|Nghêu hấp sả:120|Ốc hương rang muối:290|Bào ngư sốt dầu hào:520
Cá lóc nướng trui:220|Cá tai tượng chiên xù:230|Cá điêu hồng hấp Hồng Kông:210|Cá chẽm sốt chanh dây:260|Cá mú hấp xì dầu:420
Cá tầm nướng muối ớt:390|Cá hồi áp chảo sốt cam:350|Cá diêu hồng chưng tương:200|Cá lăng nướng riềng mẻ:280|Cá bống mú sốt chua ngọt:300
Gà ta hấp lá chanh:230|Gà nướng mật ong:240|Gà quay xôi chiên phồng:250|Gà bó xôi:260|Gà hầm thuốc bắc:270
Gà rút xương nhồi nấm:290|Vịt quay Bắc Kinh:320|Vịt nấu chao:230|Vịt om sấu:230|Bồ câu quay xôi:310
Bò lúc lắc khoai tây:260|Bò nướng lá lốt:200|Bò sốt tiêu đen:270|Bò nấu lagu bánh mì:250|Bò hầm rượu vang:290
Bò cuộn nấm kim châm:240|Bò né sốt vang:260|Bê thui chấm tương gừng:280|Dê hấp tía tô:300|Dê nướng chao:310
Sườn non nướng mật ong:250|Sườn heo sốt chua ngọt:220|Heo sữa quay nguyên con:900|Heo quay bánh hỏi:240|Giò heo muối chiên giòn:260
Thịt kho tàu nước dừa:180|Ba chỉ cuộn măng tây:190|Nấm đông cô sốt dầu hào:150|Cải thìa sốt nấm:120|Bông cải xào hải sản:180
Rau củ luộc kho quẹt:110|Đậu hũ tứ xuyên:120|Đậu hũ non sốt cua:160|Ngó sen xào tôm:170|Rau muống xào tỏi:80
Lẩu thái hải sản:320|Lẩu cá tầm măng chua:380|Lẩu gà lá é:290|Lẩu nấm thập cẩm:260|Lẩu riêu cua bắp bò:310
Lẩu mắm miền Tây:300|Cơm chiên Dương Châu:130|Cơm chiên hải sản:150|Cơm chiên cá mặn:130|Mì xào hải sản:160
Miến xào cua:200|Xôi gấc đậu xanh:90|Bánh bao kim sa:110|Bánh mì bò kho:150|Chè hạt sen long nhãn:100
Chè khúc bạch:100|Rau câu dừa:70|Bánh flan caramel:80|Kem dừa trái cây:110|Trái cây thập cẩm:100`
    .split(/[|\n]/)
    .map((entry) => {
      const [name, price] = entry.split(':')
      return { name: name!, unitPrice: Number(price) * 1000 }
    })

const SERVICES = [
  ['Trang trí sảnh hoa tươi', 12_000_000],
  ['Trang trí sảnh hoa lụa', 6_000_000],
  ['Cổng hoa cưới', 4_500_000],
  ['Backdrop chụp hình', 3_500_000],
  ['Ban nhạc sống', 8_000_000],
  ['Ca sĩ khách mời', 5_000_000],
  ['MC dẫn chương trình', 2_500_000],
  ['Nhóm múa khai tiệc', 4_000_000],
  ['Âm thanh ánh sáng cao cấp', 7_000_000],
  ['Màn hình LED', 5_500_000],
  ['Quay phim phóng sự cưới', 6_500_000],
  ['Chụp ảnh tiệc cưới', 4_500_000],
  ['Bánh kem năm tầng', 3_000_000],
  ['Tháp ly champagne', 1_800_000],
  ['Pháo kim tuyến', 800_000],
  ['Khói lạnh sân khấu', 1_200_000],
  ['Trang điểm cô dâu', 3_000_000],
  ['Xe hoa đưa rước', 3_500_000],
  ['Đội lễ tân đón khách', 2_000_000],
  ['Thiệp cưới (bộ 100)', 1_500_000]
] as const

const USERS = [
  ['tiepnhan', 'Nhân viên tiếp nhận', 'RECEPTIONIST'],
  ['thanhtoan', 'Nhân viên thanh toán', 'CASHIER'],
  ['quanly', 'Quản lý', 'MANAGER']
] as const

/** Dữ liệu bắt buộc để ứng dụng hoạt động. */
export type SeedPasswords = { tiepnhan: string; thanhtoan: string; quanly: string }

export async function seedBase(db: Db, passwords: SeedPasswords): Promise<void> {
  if (await db.regulation.findUnique({ where: { id: 1 } })) return
  const values = Object.values(passwords)
  if (values.some((password) => password.length < 8) || new Set(values).size !== values.length)
    throw new Error('Mật khẩu khởi tạo phải khác nhau và có ít nhất 8 ký tự')
  const users = await Promise.all(
    USERS.map(async ([username, fullName, role]) => ({
      username,
      fullName,
      role,
      passwordHash: await hashPassword(passwords[username])
    }))
  )
  await db.$transaction(async (tx) => {
    await tx.hallType.createMany({ data: HALL_TYPES.map(([name, price]) => ({ name, minPricePerTable: price })) })
    const typeId = new Map((await tx.hallType.findMany()).map((type) => [type.name, type.id]))
    await tx.hall.createMany({
      data: HALLS.map(([name, type, maxTables]) => ({ name, maxTables, hallTypeId: typeId.get(type)! }))
    })
    await tx.shift.createMany({
      data: [
        { name: 'Trưa', time: '10:00 - 14:00' },
        { name: 'Tối', time: '17:00 - 21:30' }
      ]
    })
    await tx.dish.createMany({ data: DISHES })
    await tx.service.createMany({ data: SERVICES.map(([name, unitPrice]) => ({ name, unitPrice })) })
    await tx.user.createMany({
      data: users
    })
    // Tạo sau cùng: dòng này đánh dấu CSDL đã sẵn sàng.
    await tx.regulation.create({ data: { id: 1, penaltyEnabled: true, penaltyRate: 1 } })
  })
}

const COUPLES = [
  ['Nguyễn Văn An', 'Trần Thị Bình'],
  ['Lê Hoàng Cường', 'Phạm Ngọc Dung'],
  ['Võ Minh Đức', 'Đặng Thu Hà'],
  ['Bùi Quang Huy', 'Hoàng Mai Lan'],
  ['Đỗ Thành Long', 'Ngô Bảo Ngọc'],
  ['Phan Gia Phúc', 'Vũ Thanh Quyên'],
  ['Trịnh Công Sơn', 'Lý Mỹ Tâm'],
  ['Hồ Trung Tín', 'Dương Cẩm Uyên']
] as const

/** Số ngày so với hôm nay, và số ngày trễ khi thanh toán (null: chưa thanh toán). */
const DEMO_EVENTS = [
  [-40, 0],
  [-33, 2],
  [-21, 0],
  [-12, 3],
  [-6, 0],
  [-4, null],
  [7, null],
  [15, null]
] as const

/** Tiệc và hóa đơn mẫu để demo; bỏ qua khi CSDL đã có tiệc. */
export async function seedDemo(db: Db): Promise<void> {
  if ((await db.booking.count()) > 0) return
  const [halls, shifts, dishes, services, creator] = await Promise.all([
    db.hall.findMany({ orderBy: { id: 'asc' }, include: { hallType: true } }),
    db.shift.findMany({ orderBy: { id: 'asc' } }),
    db.dish.findMany({ orderBy: { id: 'asc' } }),
    db.service.findMany({ orderBy: { id: 'asc' } }),
    db.user.findUniqueOrThrow({ where: { username: 'tiepnhan' } })
  ])
  const today = Date.parse(todayInVietnam())
  const dayFromToday = (offset: number) => toIso(new Date(today + offset * 86_400_000))

  for (const [index, [offset, late]] of DEMO_EVENTS.entries()) {
    const hall = halls[index % halls.length]!
    const menu = [0, 10, 18, 35, 46, 57, 80, 95].map((start) => dishes[(start + index) % dishes.length]!)
    const chosen = [index, index + 4, index + 9].map((position) => services[position % services.length]!)
    const lines = chosen.map((service) => ({
      serviceId: service.id,
      serviceName: service.name,
      quantity: 1,
      unitPrice: Number(service.unitPrice)
    }))
    const eventDate = dayFromToday(offset)
    const tablePrice = menu.reduce((sum, dish) => sum + Number(dish.unitPrice), 0)
    const tableCount = Math.min(hall.maxTables - 2, 15 + index * 3)
    const depositAmount = 10_000_000
    const booking = await db.booking.create({
      data: {
        groomName: COUPLES[index]![0],
        brideName: COUPLES[index]![1],
        phone: `090000000${index}`,
        eventDate: toDate(eventDate),
        bookedAt: toDate(dayFromToday(offset - 45)),
        hallId: hall.id,
        hallName: hall.name,
        hallTypeName: hall.hallType.name,
        shiftId: shifts[index % shifts.length]!.id,
        shiftName: shifts[index % shifts.length]!.name,
        shiftTime: shifts[index % shifts.length]!.time,
        createdById: creator.id,
        tableCount,
        spareTables: 2,
        tablePrice,
        depositAmount,
        dishes: { create: menu.map((dish) => ({ dishId: dish.id, dishName: dish.name, unitPrice: dish.unitPrice })) },
        services: { create: lines }
      }
    })
    if (late === null) continue
    const paidAt = dayFromToday(offset + late)
    const { daysLate: _daysLate, ...amounts } = calculateInvoice({
      tableCount,
      tablePrice,
      services: lines,
      depositAmount,
      eventDate,
      paidAt,
      penaltyEnabled: true,
      penaltyRate: 1
    })
    await db.invoice.create({
      data: {
        bookingId: booking.id,
        paidAt: toDate(paidAt),
        tableCount,
        tablePrice,
        depositAmount,
        ...amounts,
        details: {
          create: lines.map((line) => ({
            ...line,
            amount: line.quantity * line.unitPrice
          }))
        }
      }
    })
  }
}
