// F03: danh sách tiệc cưới (BM3) với bộ lọc. Chế độ forInvoice liệt kê tiệc chưa có hóa đơn cho F04.
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Input } from '../../../shared/api'
import { ErrorMessage, Field, PageHeader } from '../components/ui'
import { useQuery } from '../lib/api'
import { bookingCode, viDate } from '../lib/format'

const EMPTY = { keyword: '', fromDate: '', toDate: '', hallId: 0, shiftId: 0 }

export function BookingSearch({ forInvoice = false }: { forInvoice?: boolean }) {
  const [form, setForm] = useState(EMPTY)
  const [filter, setFilter] = useState<Input<'bookings:search'>>({})
  const halls = useQuery('halls:list', undefined)
  const shifts = useQuery('shifts:list', undefined)
  const result = useQuery('bookings:search', { ...filter, unpaidOnly: forInvoice })

  const search = (event: FormEvent) => {
    event.preventDefault()
    setFilter({
      keyword: form.keyword,
      fromDate: form.fromDate || undefined,
      toDate: form.toDate || undefined,
      hallId: form.hallId || undefined,
      shiftId: form.shiftId || undefined
    })
  }

  return (
    <>
      <PageHeader
        title={forInvoice ? 'Chọn tiệc để lập hóa đơn' : 'Tra cứu tiệc cưới'}
        form={forInvoice ? 'Các tiệc chưa có hóa đơn' : 'Biểu mẫu BM3'}
      />
      <form className="card filters" onSubmit={search}>
        <Field label="Tên hoặc điện thoại">
          <input type="search" value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} />
        </Field>
        <Field label="Từ ngày">
          <input type="date" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} />
        </Field>
        <Field label="Đến ngày">
          <input type="date" value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} />
        </Field>
        <Field label="Sảnh">
          <select value={form.hallId} onChange={(e) => setForm({ ...form, hallId: Number(e.target.value) })}>
            <option value={0}>Tất cả</option>
            {halls.data?.map((hall) => (
              <option key={hall.id} value={hall.id}>
                {hall.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Ca">
          <select value={form.shiftId} onChange={(e) => setForm({ ...form, shiftId: Number(e.target.value) })}>
            <option value={0}>Tất cả</option>
            {shifts.data?.map((shift) => (
              <option key={shift.id} value={shift.id}>
                {shift.name}
              </option>
            ))}
          </select>
        </Field>
        <div className="actions">
          <button className="primary">Tìm kiếm</button>
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY)
              setFilter({})
            }}
          >
            Xóa lọc
          </button>
        </div>
      </form>
      <ErrorMessage>{result.error}</ErrorMessage>
      {result.data?.length === 0 && (
        <p className="muted" role="status">
          Không tìm thấy tiệc phù hợp
        </p>
      )}
      {!!result.data?.length && (
        <table>
          <thead>
            <tr>
              <th className="num">STT</th>
              <th>Mã phiếu</th>
              <th>Tên chú rể</th>
              <th>Tên cô dâu</th>
              <th>Sảnh</th>
              <th>Ngày</th>
              <th>Giờ/Ca</th>
              <th className="num">Số lượng bàn</th>
              <th>Hóa đơn</th>
            </tr>
          </thead>
          <tbody>
            {result.data.map((row, index) => (
              <tr key={row.id}>
                <td className="num">{index + 1}</td>
                <td>
                  <Link to={forInvoice ? `/hoa-don/lap/${row.id}` : `/tiec/${row.id}`}>{bookingCode(row.id)}</Link>
                </td>
                <td>{row.groomName}</td>
                <td>{row.brideName}</td>
                <td>{row.hallName}</td>
                <td>{viDate(row.eventDate)}</td>
                <td>
                  {row.shiftName} ({row.shiftTime})
                </td>
                <td className="num">{row.tableCount}</td>
                <td>
                  <span className={`tag ${row.paid ? 'ok' : 'wait'}`}>{row.paid ? 'Đã lập' : 'Chưa lập'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {result.data?.length === 200 && <p className="muted">Chỉ hiển thị 200 tiệc mới nhất, hãy lọc thêm.</p>}
    </>
  )
}
