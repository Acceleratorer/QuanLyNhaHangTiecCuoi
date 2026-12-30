// F01: danh sách sảnh (BM1), thêm, sửa, xóa.
import { useState, type FormEvent } from 'react'
import { Dialog, ErrorMessage, Field, NumberInput, PageHeader, RemoveButton, SuccessMessage } from '../components/ui'
import { call, useAction, useQuery } from '../lib/api'
import { vnd } from '../lib/format'

interface HallDraft {
  id?: number
  name: string
  hallTypeId: number
  maxTables: number
  note: string
}

function HallDialog({ draft, onClose, onSaved }: { draft: HallDraft; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState(draft)
  const types = useQuery('hallTypes:list', undefined)
  const { busy, error, run } = useAction()
  const type = types.data?.find((item) => item.id === form.hallTypeId)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      await call('halls:save', form)
      onSaved()
    })
  }
  return (
    <Dialog title={draft.id ? 'Sửa sảnh' : 'Thêm sảnh'} onClose={onClose}>
      <form onSubmit={submit}>
        <ErrorMessage>{error ?? types.error}</ErrorMessage>
        <Field label="Tên sảnh">
          <input
            required
            maxLength={100}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field
          label="Loại sảnh"
          hint={type ? `Đơn giá bàn tối thiểu ${vnd(type.minPricePerTable)}` : 'Giá bàn tối thiểu lấy theo loại sảnh'}
        >
          <select
            required
            value={form.hallTypeId || ''}
            onChange={(e) => setForm({ ...form, hallTypeId: Number(e.target.value) })}
          >
            <option value="">Chọn loại sảnh</option>
            {types.data?.map((item) => (
              <option key={item.id} value={item.id}>
                Loại {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Số bàn tối đa">
          <NumberInput
            required
            min={1}
            value={form.maxTables}
            onChange={(maxTables) => setForm({ ...form, maxTables })}
          />
        </Field>
        <Field label="Ghi chú">
          <textarea maxLength={500} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        </Field>
        <div className="actions end">
          <button type="button" onClick={onClose}>
            Hủy
          </button>
          <button className="primary" disabled={busy}>
            Lưu sảnh
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export function Halls() {
  const halls = useQuery('halls:list', undefined)
  const [draft, setDraft] = useState<HallDraft>()
  const [message, setMessage] = useState<string>()
  const { error, run } = useAction()
  return (
    <>
      <PageHeader title="Danh sách sảnh" form="Biểu mẫu BM1">
        <button className="primary" onClick={() => setDraft({ name: '', hallTypeId: 0, maxTables: 20, note: '' })}>
          Thêm sảnh
        </button>
      </PageHeader>
      <ErrorMessage>{error ?? halls.error}</ErrorMessage>
      <SuccessMessage>{message}</SuccessMessage>
      <table>
        <thead>
          <tr>
            <th className="num">STT</th>
            <th>Tên sảnh</th>
            <th>Loại sảnh</th>
            <th className="num">Số lượng bàn tối đa</th>
            <th className="num">Đơn giá bàn tối thiểu</th>
            <th>Ghi chú</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {halls.data?.map((hall, index) => (
            <tr key={hall.id}>
              <td className="num">{index + 1}</td>
              <td>{hall.name}</td>
              <td>{hall.hallTypeName}</td>
              <td className="num">{hall.maxTables}</td>
              <td className="num">{vnd(hall.minPricePerTable)}</td>
              <td>{hall.note}</td>
              <td className="cell-actions">
                <button className="link" aria-label={`Sửa sảnh ${hall.name}`} onClick={() => setDraft(hall)}>
                  Sửa
                </button>
                <RemoveButton
                  name={`sảnh ${hall.name}`}
                  onConfirm={() =>
                    void run(async () => {
                      const { deactivated } = await call('halls:remove', { id: hall.id })
                      setMessage(
                        deactivated ? `Sảnh ${hall.name} đã có tiệc nên được ngừng sử dụng` : `Đã xóa sảnh ${hall.name}`
                      )
                      halls.reload()
                    })
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {halls.data?.length === 0 && <p className="muted">Chưa có sảnh nào.</p>}
      {draft && (
        <HallDialog
          draft={draft}
          onClose={() => setDraft(undefined)}
          onSaved={() => {
            setDraft(undefined)
            setMessage('Đã lưu sảnh')
            halls.reload()
          }}
        />
      )}
    </>
  )
}
