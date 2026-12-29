// Thành phần giao diện dùng chung: ô nhập có nhãn, ô tiền, thông báo, hộp thoại và nút xác nhận xóa.
import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'

export function PageHeader({ title, form, children }: { title: string; form?: string; children?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {form && <p className="muted">{form}</p>}
      </div>
      <div className="actions no-print">{children}</div>
    </header>
  )
}

export function ErrorMessage({ children }: { children?: string }) {
  return children ? (
    <p className="alert error" role="alert">
      {children}
    </p>
  ) : null
}

export function SuccessMessage({ children }: { children?: string }) {
  return children ? (
    <p className="alert success" role="status">
      {children}
    </p>
  ) : null
}

/** Nhãn đi kèm một ô nhập hoặc ô chọn. Gợi ý nằm ngoài nhãn để trình đọc màn hình đọc đúng tên ô. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label>
        <span>{label}</span>
        {children}
      </label>
      {hint && <small className="muted">{hint}</small>}
    </div>
  )
}

type NumberProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: number
  onChange: (value: number) => void
}

/** Ô số nguyên. */
export function NumberInput({ value, onChange, ...rest }: NumberProps) {
  return (
    <input
      type="number"
      {...rest}
      value={Number.isNaN(value) ? '' : value}
      onChange={(event) => onChange(event.target.valueAsNumber)}
    />
  )
}

/** Ô tiền: hiển thị dấu chấm phân cách nghìn, giá trị là số nguyên VND. */
export function MoneyInput({ value, onChange, ...rest }: NumberProps) {
  return (
    <input
      type="text"
      inputMode="numeric"
      {...rest}
      value={value.toLocaleString('vi-VN')}
      onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, '').slice(0, 12)))}
    />
  )
}

/** Hộp thoại dùng thẻ dialog gốc: có sẵn khóa tiêu điểm và phím Esc. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog?.open) dialog?.showModal()
  }, [])
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  )
}

/** Nút xóa luôn hỏi lại trước khi thực hiện. */
export function RemoveButton({ name, onConfirm }: { name: string; onConfirm: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="link danger" aria-label={`Xóa ${name}`} onClick={() => setOpen(true)}>
        Xóa
      </button>
      {open && (
        <Dialog title={`Xóa ${name}?`} onClose={() => setOpen(false)}>
          <p>Mục đã dùng trong phiếu đặt tiệc sẽ được ngừng sử dụng để giữ chứng từ cũ. Mục chưa dùng sẽ bị xóa hẳn.</p>
          <div className="actions end">
            <button type="button" onClick={() => setOpen(false)}>
              Giữ lại
            </button>
            <button
              type="button"
              className="danger"
              onClick={() => {
                setOpen(false)
                onConfirm()
              }}
            >
              Xóa
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
