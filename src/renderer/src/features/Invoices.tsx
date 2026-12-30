// F04: xem trước, lập và xem lại hóa đơn thanh toán (BM4).
import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { todayInVietnam } from '../../../shared/rules'
import { ErrorMessage, Field, PageHeader, SuccessMessage } from '../components/ui'
import { call, unwrap, useAction, useQuery } from '../lib/api'
import { bookingCode, invoiceCode, viDate, vnd } from '../lib/format'

interface InvoiceData {
  groomName: string
  brideName: string
  eventDate: string
  paidAt: string
  daysLate: number
  tableCount: number
  tablePrice: number
  tableTotal: number
  serviceTotal: number
  total: number
  depositAmount: number
  penalty: number
  remainingAmount: number
  lines: { id: number; name: string; quantity: number; unitPrice: number; amount: number }[]
}

/** Nội dung BM4, dùng cho cả bản xem trước và bản đã lưu. */
function InvoiceSheet({ data }: { data: InvoiceData }) {
  return (
    <section className="card sheet">
      <h2 className="print-only">HÓA ĐƠN THANH TOÁN</h2>
      <dl className="facts">
        <dt>Tên chú rể</dt>
        <dd>{data.groomName}</dd>
        <dt>Tên cô dâu</dt>
        <dd>{data.brideName}</dd>
        <dt>Ngày tổ chức</dt>
        <dd>{viDate(data.eventDate)}</dd>
        <dt>Ngày thanh toán</dt>
        <dd>{viDate(data.paidAt)}</dd>
        <dt>Số lượng bàn</dt>
        <dd>{data.tableCount}</dd>
        <dt>Đơn giá bàn</dt>
        <dd>{vnd(data.tablePrice)}</dd>
      </dl>
      <table>
        <thead>
          <tr>
            <th className="num">STT</th>
            <th>Dịch vụ</th>
            <th className="num">Số lượng</th>
            <th className="num">Đơn giá</th>
            <th className="num">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {data.lines.map((line, index) => (
            <tr key={line.id}>
              <td className="num">{index + 1}</td>
              <td>{line.name}</td>
              <td className="num">{line.quantity}</td>
              <td className="num">{vnd(line.unitPrice)}</td>
              <td className="num">{vnd(line.amount)}</td>
            </tr>
          ))}
          {data.lines.length === 0 && (
            <tr>
              <td colSpan={5} className="muted">
                Tiệc không dùng dịch vụ
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <dl className="totals">
        <dt>Tổng tiền bàn</dt>
        <dd>{vnd(data.tableTotal)}</dd>
        <dt>Tổng tiền dịch vụ</dt>
        <dd>{vnd(data.serviceTotal)}</dd>
        <dt>Tổng tiền hóa đơn</dt>
        <dd data-testid="total">{vnd(data.total)}</dd>
        <dt>Tiền đặt cọc</dt>
        <dd>{vnd(data.depositAmount)}</dd>
        <dt>Tiền phạt{data.daysLate > 0 ? ` (trễ ${data.daysLate} ngày)` : ''}</dt>
        <dd data-testid="penalty">{vnd(data.penalty)}</dd>
        <dt className="total">Còn lại</dt>
        <dd className="total" data-testid="remaining">
          {vnd(data.remainingAmount)}
        </dd>
      </dl>
    </section>
  )
}

export function InvoiceForm() {
  const bookingId = Number(useParams().bookingId)
  const navigate = useNavigate()
  const [paidAt, setPaidAt] = useState(todayInVietnam())
  const preview = useQuery('invoices:preview', paidAt ? { bookingId, paidAt } : null)
  const { busy, error, run } = useAction()
  const save = () =>
    void run(async () => {
      if (!preview.data) return
      let id: number
      try {
        ;({ id } = await call('invoices:create', {
          bookingId,
          paidAt,
          confirmedRegulation: { penaltyEnabled: preview.data.penaltyEnabled, penaltyRate: preview.data.penaltyRate }
        }))
      } catch (reason) {
        preview.reload()
        throw reason
      }
      void navigate(`/hoa-don/${id}`, { replace: true, state: { message: 'Đã lập hóa đơn' } })
    })
  return (
    <>
      <PageHeader title="Lập hóa đơn thanh toán" form={`Biểu mẫu BM4, phiếu ${bookingCode(bookingId)}`}>
        <button className="primary" disabled={busy || !preview.data} onClick={save}>
          Lưu hóa đơn
        </button>
      </PageHeader>
      <ErrorMessage>{error ?? preview.error}</ErrorMessage>
      <div className="card grid three">
        <Field label="Ngày thanh toán">
          <input type="date" max={todayInVietnam()} value={paidAt} onChange={(e) => setPaidAt(e.target.value)} />
        </Field>
        {preview.data && (
          <p className="muted">
            {preview.data.penaltyEnabled
              ? `Đang áp dụng phạt ${preview.data.penaltyRate}%/ngày trên tổng hóa đơn.`
              : 'Quy định phạt trả trễ đang tắt.'}
          </p>
        )}
      </div>
      {preview.data && (
        <InvoiceSheet
          data={{
            ...preview.data.booking,
            ...preview.data,
            lines: preview.data.booking.services.map((line) => ({
              ...line,
              id: line.serviceId,
              amount: line.quantity * line.unitPrice
            }))
          }}
        />
      )}
    </>
  )
}

export function InvoiceView() {
  const id = Number(useParams().id)
  const location = useLocation()
  const { data, error } = useQuery('invoices:get', { id })
  const pdf = useAction()
  if (error) return <ErrorMessage>{error}</ErrorMessage>
  if (!data) return <p className="muted">Đang tải…</p>
  return (
    <>
      <PageHeader title={`Hóa đơn ${invoiceCode(data.id)}`} form={`Phiếu đặt tiệc ${bookingCode(data.bookingId)}`}>
        <button
          disabled={pdf.busy}
          onClick={() => void pdf.run(async () => void unwrap(await window.api.savePdf(`Hoa-don-${invoiceCode(id)}`)))}
        >
          Lưu PDF
        </button>
      </PageHeader>
      <SuccessMessage>{(location.state as { message?: string } | null)?.message}</SuccessMessage>
      <ErrorMessage>{pdf.error}</ErrorMessage>
      <InvoiceSheet
        data={{ ...data, lines: data.details.map((line) => ({ ...line, id: line.serviceId, name: line.serviceName })) }}
      />
    </>
  )
}
