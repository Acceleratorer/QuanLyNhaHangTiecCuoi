// F02: phiếu đặt tiệc cưới (BM2). Số tiền ở đây chỉ để xem trước, main process tính lại khi lưu.
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { fitsHall, serviceTotalOf, tablePriceOf, todayInVietnam } from '../../../shared/rules'
import { ErrorMessage, Field, MoneyInput, NumberInput, PageHeader } from '../components/ui'
import { call, useAction, useQuery } from '../lib/api'
import { vnd } from '../lib/format'

interface Item {
  id: number
  name: string
  unitPrice: number
}

/** Bỏ dấu để tìm "tom" ra "tôm". */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()

/** Danh sách chọn có ô lọc. */
function Picker({
  legend,
  items,
  isChosen,
  toggle
}: {
  legend: string
  items: Item[]
  isChosen: (id: number) => boolean
  toggle: (id: number) => void
}) {
  const [filter, setFilter] = useState('')
  const visible = items.filter((item) => plain(item.name).includes(plain(filter.trim())))
  return (
    <fieldset className="picker">
      <legend>{legend}</legend>
      <input
        type="search"
        aria-label={`Lọc ${legend.toLowerCase()}`}
        placeholder="Gõ để lọc"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <div className="options">
        {visible.map((item) => (
          <label key={item.id}>
            <input type="checkbox" checked={isChosen(item.id)} onChange={() => toggle(item.id)} />
            <span>{item.name}</span>
            <span className="num">{vnd(item.unitPrice)}</span>
          </label>
        ))}
        {visible.length === 0 && <p className="muted">Không có mục phù hợp</p>}
      </div>
    </fieldset>
  )
}

export function BookingForm() {
  const navigate = useNavigate()
  const { busy, error, run } = useAction()
  const [form, setForm] = useState({
    groomName: '',
    brideName: '',
    phone: '',
    eventDate: '',
    shiftId: 0,
    hallId: 0,
    tableCount: 10,
    spareTables: 0,
    depositAmount: 0,
    note: ''
  })
  const [dishes, setDishes] = useState<{ dishId: number; note: string }[]>([])
  const [services, setServices] = useState<{ serviceId: number; quantity: number }[]>([])

  const shiftList = useQuery('shifts:list', undefined)
  const dishList = useQuery('dishes:list', undefined)
  const serviceList = useQuery('services:list', undefined)
  const hallList = useQuery(
    'halls:availability',
    form.eventDate && form.shiftId ? { eventDate: form.eventDate, shiftId: form.shiftId } : null
  )

  const shift = shiftList.data?.find((item) => item.id === form.shiftId)
  const hall = hallList.data?.find((item) => item.id === form.hallId)
  const dishLines = dishes.flatMap((line) => {
    const dish = dishList.data?.find((item) => item.id === line.dishId)
    return dish ? [{ ...line, name: dish.name, unitPrice: dish.unitPrice }] : []
  })
  const serviceLines = services.flatMap((line) => {
    const service = serviceList.data?.find((item) => item.id === line.serviceId)
    return service ? [{ ...line, name: service.name, unitPrice: service.unitPrice }] : []
  })
  const loaded = !!(shiftList.data && dishList.data && serviceList.data && hallList.data)
  const missing = loaded && (dishLines.length !== dishes.length || serviceLines.length !== services.length)
  const tablePrice = tablePriceOf(dishLines)
  const estimate = tablePrice * (form.tableCount || 0) + serviceTotalOf(serviceLines)

  const warnings = [
    hall && !hall.available && `Sảnh ${hall.name} đã có tiệc trong ngày và ca này`,
    hall &&
      !fitsHall(form.tableCount, form.spareTables, hall.maxTables) &&
      `Tổng số bàn vượt sức chứa ${hall.maxTables} bàn của sảnh ${hall.name}`,
    hall &&
      dishes.length > 0 &&
      tablePrice < hall.minPricePerTable &&
      `Cần thêm món: đơn giá bàn chưa đạt mức tối thiểu ${vnd(hall.minPricePerTable)}`
  ].filter((text) => typeof text === 'string')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!loaded || !hall || !shift || missing) return
    void run(async () => {
      try {
        const { id } = await call('bookings:create', {
          ...form,
          confirmedSlot: { hallName: hall.name, shiftName: shift.name, shiftTime: shift.time },
          dishes: dishLines.map(({ dishId, note, name, unitPrice }) => ({
            dishId,
            note,
            confirmed: { name, unitPrice }
          })),
          services: serviceLines.map(({ serviceId, quantity, name, unitPrice }) => ({
            serviceId,
            quantity,
            confirmed: { name, unitPrice }
          }))
        })
        void navigate(`/tiec/${id}`, { state: { message: 'Đã lưu phiếu đặt tiệc' } })
      } catch (reason) {
        // Giữ thông tin khách, ghi chú và số lượng. Nhân viên xem lại rồi tự bấm lưu lần nữa.
        shiftList.reload()
        hallList.reload()
        dishList.reload()
        serviceList.reload()
        throw reason
      }
    })
  }

  return (
    <form onSubmit={submit}>
      <PageHeader title="Nhận đặt tiệc cưới" form="Biểu mẫu BM2" />
      <ErrorMessage>{shiftList.error ?? dishList.error ?? serviceList.error ?? hallList.error}</ErrorMessage>
      <div className="with-summary">
        <div>
          <section className="card">
            <h2>Thông tin tiệc</h2>
            <div className="grid three">
              <Field label="Tên chú rể">
                <input
                  required
                  maxLength={100}
                  value={form.groomName}
                  onChange={(e) => setForm({ ...form, groomName: e.target.value })}
                />
              </Field>
              <Field label="Tên cô dâu">
                <input
                  required
                  maxLength={100}
                  value={form.brideName}
                  onChange={(e) => setForm({ ...form, brideName: e.target.value })}
                />
              </Field>
              <Field label="Điện thoại">
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </Field>
              <Field label="Ngày tổ chức">
                <input
                  required
                  type="date"
                  min={todayInVietnam()}
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                />
              </Field>
              <Field label="Ca">
                <select
                  required
                  value={form.shiftId || ''}
                  onChange={(e) => setForm({ ...form, shiftId: Number(e.target.value) })}
                >
                  <option value="">Chọn ca</option>
                  {shiftList.data?.map((shift) => (
                    <option key={shift.id} value={shift.id}>
                      {shift.name} ({shift.time})
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Sảnh" hint={hallList.data ? undefined : 'Chọn ngày và ca để xem sảnh trống'}>
                <select
                  required
                  value={form.hallId || ''}
                  disabled={!hallList.data}
                  onChange={(e) => setForm({ ...form, hallId: Number(e.target.value) })}
                >
                  <option value="">Chọn sảnh</option>
                  {hallList.data?.map((item) => (
                    <option key={item.id} value={item.id} disabled={!item.available}>
                      {item.name} - loại {item.hallTypeName}, {item.maxTables} bàn{item.available ? '' : ' (đã đặt)'}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Số lượng bàn">
                <NumberInput
                  required
                  min={1}
                  value={form.tableCount}
                  onChange={(tableCount) => setForm({ ...form, tableCount })}
                />
              </Field>
              <Field label="Số bàn dự trữ" hint="Tính vào sức chứa, không tính tiền">
                <NumberInput
                  required
                  min={0}
                  value={form.spareTables}
                  onChange={(spareTables) => setForm({ ...form, spareTables })}
                />
              </Field>
              <Field label="Tiền đặt cọc">
                <MoneyInput
                  required
                  value={form.depositAmount}
                  onChange={(depositAmount) => setForm({ ...form, depositAmount })}
                />
              </Field>
            </div>
            <Field label="Ghi chú">
              <textarea
                maxLength={500}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </Field>
          </section>

          <section className="card">
            <h2>Món ăn và dịch vụ</h2>
            <div className="grid two">
              <Picker
                legend="Món ăn"
                items={dishList.data ?? []}
                isChosen={(id) => dishes.some((line) => line.dishId === id)}
                toggle={(id) =>
                  setDishes((lines) =>
                    lines.some((line) => line.dishId === id)
                      ? lines.filter((line) => line.dishId !== id)
                      : [...lines, { dishId: id, note: '' }]
                  )
                }
              />
              <Picker
                legend="Dịch vụ"
                items={serviceList.data ?? []}
                isChosen={(id) => services.some((line) => line.serviceId === id)}
                toggle={(id) =>
                  setServices((lines) =>
                    lines.some((line) => line.serviceId === id)
                      ? lines.filter((line) => line.serviceId !== id)
                      : [...lines, { serviceId: id, quantity: 1 }]
                  )
                }
              />
            </div>
            {dishLines.length > 0 && (
              <table>
                <caption>Món ăn đã chọn (cho một bàn)</caption>
                <thead>
                  <tr>
                    <th className="num">STT</th>
                    <th>Món ăn</th>
                    <th className="num">Đơn giá</th>
                    <th>Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {dishLines.map((line, index) => (
                    <tr key={line.dishId}>
                      <td className="num">{index + 1}</td>
                      <td>{line.name}</td>
                      <td className="num">{vnd(line.unitPrice)}</td>
                      <td>
                        <input
                          aria-label={`Ghi chú món ${line.name}`}
                          maxLength={500}
                          value={line.note}
                          onChange={(e) =>
                            setDishes((lines) =>
                              lines.map((item) =>
                                item.dishId === line.dishId ? { ...item, note: e.target.value } : item
                              )
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {serviceLines.length > 0 && (
              <table>
                <caption>Dịch vụ đã chọn</caption>
                <thead>
                  <tr>
                    <th className="num">STT</th>
                    <th>Dịch vụ</th>
                    <th className="num">Số lượng</th>
                    <th className="num">Đơn giá</th>
                  </tr>
                </thead>
                <tbody>
                  {serviceLines.map((line, index) => (
                    <tr key={line.serviceId}>
                      <td className="num">{index + 1}</td>
                      <td>{line.name}</td>
                      <td className="num">
                        <NumberInput
                          aria-label={`Số lượng ${line.name}`}
                          required
                          min={1}
                          value={line.quantity}
                          onChange={(quantity) =>
                            setServices((lines) =>
                              lines.map((item) => (item.serviceId === line.serviceId ? { ...item, quantity } : item))
                            )
                          }
                        />
                      </td>
                      <td className="num">{vnd(line.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>

        <aside className="card summary" aria-label="Tạm tính">
          <h2>Tạm tính</h2>
          <dl>
            <dt>Đơn giá bàn ({dishes.length} món)</dt>
            <dd>{vnd(tablePrice)}</dd>
            <dt>Tiền bàn</dt>
            <dd>{vnd(tablePrice * (form.tableCount || 0))}</dd>
            <dt>Dịch vụ</dt>
            <dd>{vnd(serviceTotalOf(serviceLines))}</dd>
            <dt className="total">Tổng dự kiến</dt>
            <dd className="total">{vnd(estimate)}</dd>
            <dt>Đặt cọc</dt>
            <dd>{vnd(form.depositAmount)}</dd>
          </dl>
          {warnings.map((text) => (
            <p key={text} className="alert warning">
              {text}
            </p>
          ))}
          <ErrorMessage>{error}</ErrorMessage>
          {missing && (
            <button
              type="button"
              onClick={() => {
                setDishes(dishLines.map(({ dishId, note }) => ({ dishId, note })))
                setServices(serviceLines.map(({ serviceId, quantity }) => ({ serviceId, quantity })))
              }}
            >
              Bỏ các món và dịch vụ đã ngừng cung cấp
            </button>
          )}
          <button className="primary wide" disabled={busy || !loaded || missing || !hall?.available || !shift}>
            {busy ? 'Đang lưu…' : 'Lưu phiếu'}
          </button>
        </aside>
      </div>
    </form>
  )
}
