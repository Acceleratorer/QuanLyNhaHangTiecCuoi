// Khung ứng dụng: kết nối CSDL, đăng nhập, menu theo vai trò và định tuyến màn hình.
import { useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes } from 'react-router-dom'
import type { SessionUser } from '../../shared/api'
import { ErrorMessage } from './components/ui'
import { ChangePassword, DbSetup, Login } from './features/Access'
import { BookingDetail } from './features/BookingDetail'
import { BookingForm } from './features/BookingForm'
import { BookingSearch } from './features/BookingSearch'
import { Halls } from './features/Halls'
import { Home } from './features/Home'
import { InvoiceForm, InvoiceView } from './features/Invoices'
import { Regulations } from './features/Regulations'
import { Reports } from './features/Reports'
import { call } from './lib/api'
import { ROLE_LABEL } from './lib/format'

type Role = SessionUser['role']

/** Menu chỉ ẩn bớt cho gọn; quyền thật được main process kiểm tra ở từng kênh. */
const MENU: { to: string; label: string; roles: Role[] }[] = [
  { to: '/', label: 'Trang chủ', roles: ['RECEPTIONIST', 'CASHIER', 'MANAGER'] },
  { to: '/dat-tiec', label: 'Nhận đặt tiệc', roles: ['RECEPTIONIST', 'MANAGER'] },
  { to: '/tra-cuu', label: 'Tra cứu tiệc', roles: ['RECEPTIONIST', 'CASHIER', 'MANAGER'] },
  { to: '/hoa-don', label: 'Lập hóa đơn', roles: ['CASHIER', 'MANAGER'] },
  { to: '/sanh', label: 'Danh sách sảnh', roles: ['RECEPTIONIST', 'MANAGER'] },
  { to: '/bao-cao', label: 'Báo cáo tháng', roles: ['MANAGER'] },
  { to: '/quy-dinh', label: 'Thay đổi quy định', roles: ['MANAGER'] }
]

export function App() {
  const [connection, setConnection] = useState<'checking' | 'ready' | { error: string }>('checking')
  const [user, setUser] = useState<SessionUser | null>(null)
  const [changingPassword, setChangingPassword] = useState(false)
  const [error, setError] = useState<string>()

  useEffect(() => {
    void window.api.dbStatus().then((result) => setConnection(result.ok ? 'ready' : { error: result.error }))
  }, [])

  if (connection === 'checking') return <p className="center muted">Đang kết nối cơ sở dữ liệu…</p>
  if (typeof connection === 'object')
    return <DbSetup reason={connection.error} onConnected={() => setConnection('ready')} />
  if (!user) return <Login onLogin={setUser} />

  const menu = MENU.filter((item) => item.roles.includes(user.role))
  const allow = (path: string, element: React.ReactNode) =>
    menu.some((item) => item.to === path) ? element : <Navigate to="/" replace />

  const logout = () => {
    call('auth:logout', undefined)
      .then(() => setUser(null))
      .catch((reason: Error) => setError(reason.message))
  }

  return (
    <div className="shell">
      <aside className="no-print">
        <p className="brand">Quản lý tiệc cưới</p>
        <nav aria-label="Chức năng">
          {menu.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="account">
          <strong>{user.fullName}</strong>
          {user.fullName !== ROLE_LABEL[user.role] && <span>{ROLE_LABEL[user.role]}</span>}
          <button type="button" className="link" onClick={() => setChangingPassword(true)}>
            Đổi mật khẩu
          </button>
          <button type="button" className="link" onClick={logout}>
            Đăng xuất
          </button>
        </div>
      </aside>
      <main>
        <ErrorMessage>{error}</ErrorMessage>
        <Routes>
          <Route path="/" element={<Home role={user.role} />} />
          <Route path="/dat-tiec" element={allow('/dat-tiec', <BookingForm />)} />
          <Route path="/tra-cuu" element={<BookingSearch />} />
          <Route path="/tiec/:id" element={<BookingDetail role={user.role} />} />
          <Route path="/hoa-don" element={allow('/hoa-don', <BookingSearch forInvoice />)} />
          <Route path="/hoa-don/lap/:bookingId" element={allow('/hoa-don', <InvoiceForm />)} />
          <Route path="/hoa-don/:id" element={allow('/hoa-don', <InvoiceView />)} />
          <Route path="/sanh" element={allow('/sanh', <Halls />)} />
          <Route path="/bao-cao" element={allow('/bao-cao', <Reports />)} />
          <Route path="/quy-dinh" element={allow('/quy-dinh', <Regulations />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {changingPassword && <ChangePassword onClose={() => setChangingPassword(false)} />}
    </div>
  )
}
