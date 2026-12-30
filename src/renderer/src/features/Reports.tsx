// F05: báo cáo doanh số tháng (BM5), xuất CSV cho Excel và PDF.
import { useState, type FormEvent } from 'react'
import { todayInVietnam } from '../../../shared/rules'
import { ErrorMessage, Field, NumberInput, PageHeader } from '../components/ui'
import { unwrap, useAction, useQuery } from '../lib/api'
import { vnd } from '../lib/format'

const two = (value: number) => String(value).padStart(2, '0')

export function Reports() {
  const [year, month] = todayInVietnam().split('-').map(Number) as [number, number]
  const [form, setForm] = useState({ month, year })
  const [period, setPeriod] = useState(form)
  const { data, error, reload } = useQuery('reports:monthly', period)
  const file = useAction()
  const name = `Bao-cao-doanh-so-${period.year}-${two(period.month)}`

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (period.month === form.month && period.year === form.year) reload()
    else setPeriod(form)
  }
  const saveCsv = () =>
    void file.run(async () => {
      if (!data) return
      unwrap(
        await window.api.saveCsv(name, [
          ['STT', 'Ngày', 'Số lượng tiệc cưới', 'Doanh thu', 'Tỉ lệ (%)'],
          ...data.days.map((row, index) => [
            index + 1,
            // Dạng năm-tháng-ngày để Excel đọc đúng ở mọi thiết lập vùng của Windows.
            `${data.year}-${two(data.month)}-${two(row.day)}`,
            row.bookingCount,
            row.revenue,
            row.revenueRatio
          ]),
          ['', 'Tổng', data.days.reduce((sum, row) => sum + row.bookingCount, 0), data.totalRevenue, '']
        ])
      )
    })

  return (
    <>
      <PageHeader
        title="Báo cáo doanh số"
        form="Biểu mẫu BM5, doanh thu tính theo ngày thanh toán, không gồm tiền phạt"
      >
        <button disabled={!data || file.busy} onClick={saveCsv}>
          Xuất CSV
        </button>
        <button
          disabled={!data || file.busy}
          onClick={() => void file.run(async () => void unwrap(await window.api.savePdf(name)))}
        >
          Lưu PDF
        </button>
      </PageHeader>
      <form className="card filters no-print" onSubmit={submit}>
        <Field label="Tháng">
          <NumberInput
            required
            min={1}
            max={12}
            value={form.month}
            onChange={(value) => setForm({ ...form, month: value })}
          />
        </Field>
        <Field label="Năm">
          <NumberInput
            required
            min={2000}
            max={2100}
            value={form.year}
            onChange={(value) => setForm({ ...form, year: value })}
          />
        </Field>
        <div className="actions">
          <button className="primary">Lập báo cáo</button>
        </div>
      </form>
      <ErrorMessage>{file.error ?? error}</ErrorMessage>
      {data && (
        <>
          <p className="headline">
            Tháng {two(data.month)}/{data.year}: tổng doanh thu{' '}
            <strong data-testid="revenue">{vnd(data.totalRevenue)}</strong>
          </p>
          <table>
            <thead>
              <tr>
                <th className="num">STT</th>
                <th>Ngày</th>
                <th className="num">Số lượng tiệc cưới</th>
                <th className="num">Doanh thu</th>
                <th className="num">Tỉ lệ</th>
                <th aria-hidden="true" className="bar-column" />
              </tr>
            </thead>
            <tbody>
              {data.days.map((row, index) => (
                <tr key={row.day}>
                  <td className="num">{index + 1}</td>
                  <td>
                    {two(row.day)}/{two(data.month)}/{data.year}
                  </td>
                  <td className="num">{row.bookingCount}</td>
                  <td className="num">{vnd(row.revenue)}</td>
                  <td className="num">{row.revenueRatio.toLocaleString('vi-VN')}%</td>
                  <td aria-hidden="true">
                    <div className="bar" style={{ width: `${row.revenueRatio}%` }} />
                  </td>
                </tr>
              ))}
              {data.days.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted">
                    Tháng này chưa có hóa đơn nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}
    </>
  )
}
