// F06: thay đổi quy định gồm loại sảnh, ca, món ăn, dịch vụ và phạt trả trễ.
import { useState, type FormEvent, type ReactNode } from 'react'
import {
  Dialog,
  ErrorMessage,
  Field,
  MoneyInput,
  NumberInput,
  PageHeader,
  RemoveButton,
  SuccessMessage
} from '../components/ui'
import { call, useAction, useQuery } from '../lib/api'
import { vnd } from '../lib/format'

interface Row {
  id?: number
  name: string
  price?: number
  /** Giờ của ca hoặc ghi chú của món ăn. */
  extra?: string
}

/** Bảng danh mục có thêm, sửa, xóa; bốn danh mục của QĐ6 chỉ khác nhau ở cột và kênh gọi. */
function CatalogTable(props: {
  noun: string
  rows?: Row[]
  loadError?: string
  priceLabel?: string
  extraLabel?: string
  extraRequired?: boolean
  save: (row: Row) => Promise<unknown>
  remove: (id: number) => Promise<{ deactivated: boolean }>
  reload: () => void
}) {
  const { noun, rows, priceLabel, extraLabel } = props
  const [draft, setDraft] = useState<Row>()
  const [message, setMessage] = useState<string>()
  const saving = useAction()
  const removing = useAction()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!draft) return
    void saving.run(async () => {
      await props.save(draft)
      setDraft(undefined)
      setMessage(`Đã lưu ${noun} ${draft.name}`)
      props.reload()
    })
  }

  return (
    <section>
      <div className="actions end">
        <button
          className="primary"
          onClick={() => setDraft({ name: '', price: priceLabel ? 0 : undefined, extra: extraLabel ? '' : undefined })}
        >
          Thêm {noun}
        </button>
      </div>
      <ErrorMessage>{removing.error ?? props.loadError}</ErrorMessage>
      <SuccessMessage>{message}</SuccessMessage>
      <table>
        <thead>
          <tr>
            <th className="num">STT</th>
            <th>Tên {noun}</th>
            {priceLabel && <th className="num">{priceLabel}</th>}
            {extraLabel && <th>{extraLabel}</th>}
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows?.map((row, index) => (
            <tr key={row.id}>
              <td className="num">{index + 1}</td>
              <td>{row.name}</td>
              {priceLabel && <td className="num">{vnd(row.price ?? 0)}</td>}
              {extraLabel && <td>{row.extra}</td>}
              <td className="cell-actions">
                <button className="link" aria-label={`Sửa ${noun} ${row.name}`} onClick={() => setDraft(row)}>
                  Sửa
                </button>
                <RemoveButton
                  name={`${noun} ${row.name}`}
                  onConfirm={() =>
                    void removing.run(async () => {
                      const { deactivated } = await props.remove(row.id!)
                      setMessage(deactivated ? `Đã ngừng sử dụng ${noun} ${row.name}` : `Đã xóa ${noun} ${row.name}`)
                      props.reload()
                    })
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {draft && (
        <Dialog title={`${draft.id ? 'Sửa' : 'Thêm'} ${noun}`} onClose={() => setDraft(undefined)}>
          <form onSubmit={submit}>
            <ErrorMessage>{saving.error}</ErrorMessage>
            <Field label={`Tên ${noun}`}>
              <input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Field>
            {priceLabel && (
              <Field label={priceLabel} hint="Phiếu đã lập vẫn giữ giá cũ">
                <MoneyInput required value={draft.price ?? 0} onChange={(price) => setDraft({ ...draft, price })} />
              </Field>
            )}
            {extraLabel && (
              <Field label={extraLabel}>
                <input
                  required={props.extraRequired}
                  value={draft.extra ?? ''}
                  onChange={(e) => setDraft({ ...draft, extra: e.target.value })}
                />
              </Field>
            )}
            <div className="actions end">
              <button type="button" onClick={() => setDraft(undefined)}>
                Hủy
              </button>
              <button className="primary" disabled={saving.busy}>
                Lưu {noun}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </section>
  )
}

function HallTypes() {
  const { data, error, reload } = useQuery('hallTypes:list', undefined)
  return (
    <CatalogTable
      noun="loại sảnh"
      priceLabel="Đơn giá bàn tối thiểu"
      rows={data?.map((row) => ({ id: row.id, name: row.name, price: row.minPricePerTable }))}
      loadError={error}
      save={(row) => call('hallTypes:save', { id: row.id, name: row.name, minPricePerTable: row.price ?? 0 })}
      remove={(id) => call('hallTypes:remove', { id })}
      reload={reload}
    />
  )
}

function Shifts() {
  const { data, error, reload } = useQuery('shifts:list', undefined)
  return (
    <CatalogTable
      noun="ca"
      extraLabel="Giờ"
      extraRequired
      rows={data?.map((row) => ({ id: row.id, name: row.name, extra: row.time }))}
      loadError={error}
      save={(row) => call('shifts:save', { id: row.id, name: row.name, time: row.extra ?? '' })}
      remove={(id) => call('shifts:remove', { id })}
      reload={reload}
    />
  )
}

function Dishes() {
  const { data, error, reload } = useQuery('dishes:list', undefined)
  return (
    <CatalogTable
      noun="món ăn"
      priceLabel="Đơn giá"
      extraLabel="Ghi chú"
      rows={data?.map((row) => ({ id: row.id, name: row.name, price: row.unitPrice, extra: row.note }))}
      loadError={error}
      save={(row) => call('dishes:save', { id: row.id, name: row.name, unitPrice: row.price ?? 0, note: row.extra })}
      remove={(id) => call('dishes:remove', { id })}
      reload={reload}
    />
  )
}

function Services() {
  const { data, error, reload } = useQuery('services:list', undefined)
  return (
    <CatalogTable
      noun="dịch vụ"
      priceLabel="Đơn giá"
      rows={data?.map((row) => ({ id: row.id, name: row.name, price: row.unitPrice }))}
      loadError={error}
      save={(row) => call('services:save', { id: row.id, name: row.name, unitPrice: row.price ?? 0 })}
      remove={(id) => call('services:remove', { id })}
      reload={reload}
    />
  )
}

function PenaltyForm({ initial }: { initial: { penaltyEnabled: boolean; penaltyRate: number } }) {
  const [form, setForm] = useState(initial)
  const [saved, setSaved] = useState(false)
  const { busy, error, run } = useAction()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSaved(false)
    void run(async () => {
      await call('regulations:save', form)
      setSaved(true)
    })
  }
  return (
    <form className="card narrow" onSubmit={submit}>
      <ErrorMessage>{error}</ErrorMessage>
      <SuccessMessage>{saved ? 'Đã lưu quy định phạt' : undefined}</SuccessMessage>
      <label className="check">
        <input
          type="checkbox"
          checked={form.penaltyEnabled}
          onChange={(e) => setForm({ ...form, penaltyEnabled: e.target.checked })}
        />
        Áp dụng phạt khi thanh toán trễ
      </label>
      <Field
        label="Tỷ lệ phạt mỗi ngày (%)"
        hint="Tính trên tổng hóa đơn trừ tiền cọc, áp dụng cho hóa đơn lập từ bây giờ"
      >
        <NumberInput
          required
          min={0}
          max={100}
          step={0.01}
          value={form.penaltyRate}
          onChange={(penaltyRate) => setForm({ ...form, penaltyRate })}
        />
      </Field>
      <button className="primary" disabled={busy}>
        Lưu quy định
      </button>
    </form>
  )
}

function Penalty() {
  const { data, error } = useQuery('regulations:get', undefined)
  if (error) return <ErrorMessage>{error}</ErrorMessage>
  return data ? <PenaltyForm initial={data} /> : <p className="muted">Đang tải…</p>
}

const TABS: { key: string; label: string; content: ReactNode }[] = [
  { key: 'hallTypes', label: 'Loại sảnh', content: <HallTypes /> },
  { key: 'shifts', label: 'Ca', content: <Shifts /> },
  { key: 'dishes', label: 'Món ăn', content: <Dishes /> },
  { key: 'services', label: 'Dịch vụ', content: <Services /> },
  { key: 'penalty', label: 'Phạt trả trễ', content: <Penalty /> }
]

export function Regulations() {
  const [active, setActive] = useState('hallTypes')
  return (
    <>
      <PageHeader title="Thay đổi quy định" form="Quy định QĐ6" />
      <div className="tabs">
        {TABS.map((tab) => (
          <button key={tab.key} aria-pressed={tab.key === active} onClick={() => setActive(tab.key)}>
            {tab.label}
          </button>
        ))}
      </div>
      {TABS.find((tab) => tab.key === active)?.content}
    </>
  )
}
