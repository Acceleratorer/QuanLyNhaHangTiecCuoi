// Trang chủ: tiệc hôm nay, tiệc chưa có hóa đơn và tình trạng sảnh theo ngày, ca.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Output, SessionUser } from '../../../shared/api'
import { todayInVietnam } from '../../../shared/rules'
import { ErrorMessage, Field, PageHeader } from '../components/ui'
import { useQuery } from '../lib/api'
import { bookingCode, viDate, vnd } from '../lib/format'

function BookingList({ rows, empty }: { rows?: Output<'bookings:search'>; empty: string }) {
  if (!rows) return <p className="muted">Đang tải…</p>
  if (rows.length === 0) return <p className="muted">{empty}</p>
  return (
    <ul className="rows">
      {rows.slice(0, 8).map((row) => (
        <li key={row.id}>
          <Link to={`/tiec/${row.id}`}>
            {row.groomName} và {row.brideName}
          </Link>
          <span className="muted">
            {bookingCode(row.id)}, {viDate(row.eventDate)}, ca {row.shiftName}, sảnh {row.hallName}
          </span>
        </li>
      ))}
    </ul>
  )
}

function HallCalendar() {
  const [eventDate, setEventDate] = useState(todayInVietnam())
  const [chosenShift, setChosenShift] = useState<number>()
  const shifts = useQuery('shifts:list', undefined)
  const shiftId = chosenShift ?? shifts.data?.[0]?.id
  const halls = useQuery('halls:availability', shiftId && eventDate ? { eventDate, shiftId } : null)
  return (
    <section className="card">
      <h2>Tình trạng sảnh</h2>
      <div className="grid three">
        <Field label="Ngày xem">
          <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
        </Field>
        <Field label="Ca xem">
          <select value={shiftId ?? ''} onChange={(e) => setChosenShift(Number(e.target.value))}>
            {shifts.data?.map((shift) => (
              <option key={shift.id} value={shift.id}>
                {shift.name} ({shift.time})
              </option>
            ))}
          </select>
        </Field>
      </div>
      <ErrorMessage>{halls.error ?? shifts.error}</ErrorMessage>
      <ul className="hall-grid">
        {halls.data?.map((hall) => (
          <li key={hall.id} className={hall.available ? 'free' : 'busy'}>
            <strong>{hall.name}</strong>
            <span>
              Loại {hall.hallTypeName}, {hall.maxTables} bàn
            </span>
            <span>Từ {vnd(hall.minPricePerTable)}</span>
            <span className={`tag ${hall.available ? 'ok' : 'off'}`}>{hall.available ? 'Còn trống' : 'Đã đặt'}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Home({ role }: { role: SessionUser['role'] }) {
  const today = todayInVietnam()
  const todays = useQuery('bookings:search', { fromDate: today, toDate: today })
  const unpaid = useQuery('bookings:search', { toDate: today, unpaidOnly: true })
  return (
    <>
      <PageHeader title="Trang chủ" form={`Hôm nay ${viDate(today)}`} />
      <ErrorMessage>{todays.error ?? unpaid.error}</ErrorMessage>
      <div className="grid two">
        <section className="card">
          <h2>Tiệc hôm nay</h2>
          <BookingList rows={todays.data} empty="Hôm nay không có tiệc" />
        </section>
        <section className="card">
          <h2>Đã tổ chức, chưa có hóa đơn</h2>
          <BookingList rows={unpaid.data} empty="Không còn tiệc nào chờ thanh toán" />
        </section>
      </div>
      {role !== 'CASHIER' && <HallCalendar />}
    </>
  )
}
