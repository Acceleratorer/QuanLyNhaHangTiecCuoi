// Chi tiết phiếu đặt tiệc (chỉ đọc) và lưu phiếu thành PDF A4.
import { Link, useLocation, useParams } from 'react-router-dom'
import type { SessionUser } from '../../../shared/api'
import { serviceTotalOf } from '../../../shared/rules'
import { ErrorMessage, PageHeader, SuccessMessage } from '../components/ui'
import { unwrap, useAction, useQuery } from '../lib/api'
import { bookingCode, viDate, vnd } from '../lib/format'

export function BookingDetail({ role }: { role: SessionUser['role'] }) {
  const id = Number(useParams().id)
  const location = useLocation()
  const { data, error } = useQuery('bookings:get', { id })
  const pdf = useAction()
  if (error) return <ErrorMessage>{error}</ErrorMessage>
  if (!data) return <p className="muted">Đang tải…</p>
  const serviceTotal = serviceTotalOf(data.services)
  return (
    <>
      <PageHeader
        title={`Phiếu đặt tiệc ${bookingCode(data.id)}`}
        form={`Lập ngày ${viDate(data.bookedAt)} bởi ${data.createdBy}`}
      >
        <button
          disabled={pdf.busy}
          onClick={() =>
            void pdf.run(async () => void unwrap(await window.api.savePdf(`Phieu-dat-tiec-${bookingCode(id)}`)))
          }
        >
          Lưu PDF
        </button>
        {role !== 'RECEPTIONIST' &&
          (data.invoiceId ? (
            <Link className="button primary" to={`/hoa-don/${data.invoiceId}`}>
              Xem hóa đơn
            </Link>
          ) : (
            <Link className="button primary" to={`/hoa-don/lap/${data.id}`}>
              Lập hóa đơn
            </Link>
          ))}
      </PageHeader>
      <SuccessMessage>{(location.state as { message?: string } | null)?.message}</SuccessMessage>
      <ErrorMessage>{pdf.error}</ErrorMessage>
      <section className="card">
        <dl className="facts">
          <dt>Tên chú rể</dt>
          <dd>{data.groomName}</dd>
          <dt>Tên cô dâu</dt>
          <dd>{data.brideName}</dd>
          <dt>Điện thoại</dt>
          <dd>{data.phone}</dd>
          <dt>Ngày tổ chức</dt>
          <dd>{viDate(data.eventDate)}</dd>
          <dt>Ca</dt>
          <dd>
            {data.shiftName} ({data.shiftTime})
          </dd>
          <dt>Sảnh</dt>
          <dd>
            {data.hallName}, loại {data.hallTypeName}
          </dd>
          <dt>Số lượng bàn</dt>
          <dd>{data.tableCount}</dd>
          <dt>Số bàn dự trữ</dt>
          <dd>{data.spareTables}</dd>
          <dt>Tiền đặt cọc</dt>
          <dd>{vnd(data.depositAmount)}</dd>
          <dt>Đơn giá bàn</dt>
          <dd>{vnd(data.tablePrice)}</dd>
          <dt>Tổng dự kiến</dt>
          <dd>{vnd(data.tablePrice * data.tableCount + serviceTotal)}</dd>
          {data.note && (
            <>
              <dt>Ghi chú</dt>
              <dd>{data.note}</dd>
            </>
          )}
        </dl>
      </section>
      <table>
        <caption>Món ăn</caption>
        <thead>
          <tr>
            <th className="num">STT</th>
            <th>Món ăn</th>
            <th className="num">Đơn giá</th>
            <th>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          {data.dishes.map((line, index) => (
            <tr key={line.dishId}>
              <td className="num">{index + 1}</td>
              <td>{line.name}</td>
              <td className="num">{vnd(line.unitPrice)}</td>
              <td>{line.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.services.length > 0 && (
        <table>
          <caption>Dịch vụ</caption>
          <thead>
            <tr>
              <th className="num">STT</th>
              <th>Dịch vụ</th>
              <th className="num">Số lượng</th>
              <th className="num">Đơn giá</th>
            </tr>
          </thead>
          <tbody>
            {data.services.map((line, index) => (
              <tr key={line.serviceId}>
                <td className="num">{index + 1}</td>
                <td>{line.name}</td>
                <td className="num">{line.quantity}</td>
                <td className="num">{vnd(line.unitPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
