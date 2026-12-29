// Màn hình cấu hình CSDL lần đầu, đăng nhập và đổi mật khẩu.
import { useState, type FormEvent } from 'react'
import type { SessionUser } from '../../../shared/api'
import { Dialog, ErrorMessage, Field, NumberInput, SuccessMessage } from '../components/ui'
import { call, unwrap, useAction } from '../lib/api'

export function DbSetup({ reason, onConnected }: { reason: string; onConnected: () => void }) {
  const [form, setForm] = useState({
    host: '127.0.0.1',
    port: 5433,
    database: 'wedding',
    user: 'wedding',
    password: ''
  })
  const { busy, error, run } = useAction()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      unwrap(await window.api.dbConfigure(form))
      onConnected()
    })
  }
  return (
    <main className="gate">
      <form className="card" onSubmit={submit}>
        <h1>Kết nối cơ sở dữ liệu</h1>
        <ErrorMessage>{error ?? reason}</ErrorMessage>
        <Field label="Địa chỉ máy chủ" hint="Địa chỉ IP của máy chạy PostgreSQL trong mạng nội bộ">
          <input required value={form.host} onChange={(e) => setForm({ ...form, host: e.target.value })} />
        </Field>
        <Field label="Cổng">
          <NumberInput required min={1} max={65535} value={form.port} onChange={(port) => setForm({ ...form, port })} />
        </Field>
        <Field label="Tên CSDL">
          <input required value={form.database} onChange={(e) => setForm({ ...form, database: e.target.value })} />
        </Field>
        <Field label="Tài khoản CSDL">
          <input required value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })} />
        </Field>
        <Field label="Mật khẩu CSDL">
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </Field>
        <button className="primary" disabled={busy}>
          {busy ? 'Đang kết nối…' : 'Kết nối'}
        </button>
      </form>
    </main>
  )
}

export function Login({ onLogin }: { onLogin: (user: SessionUser) => void }) {
  const [form, setForm] = useState({ username: '', password: '' })
  const { busy, error, run } = useAction()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => onLogin(await call('auth:login', form)))
  }
  return (
    <main className="gate">
      <form className="card" onSubmit={submit}>
        <h1>Quản lý tiệc cưới</h1>
        <p className="muted">Đăng nhập bằng tài khoản nội bộ</p>
        <ErrorMessage>{error}</ErrorMessage>
        <Field label="Tên đăng nhập">
          <input
            required
            autoFocus
            autoComplete="username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
        </Field>
        <Field label="Mật khẩu">
          <input
            required
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </Field>
        <button className="primary" disabled={busy}>
          {busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
      </form>
    </main>
  )
}

export function ChangePassword({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' })
  const [done, setDone] = useState(false)
  const { busy, error, run } = useAction()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      await call('auth:changePassword', form)
      setDone(true)
    })
  }
  return (
    <Dialog title="Đổi mật khẩu" onClose={onClose}>
      <form onSubmit={submit}>
        <ErrorMessage>{error}</ErrorMessage>
        <SuccessMessage>{done ? 'Đã đổi mật khẩu' : undefined}</SuccessMessage>
        <Field label="Mật khẩu hiện tại">
          <input
            required
            type="password"
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
          />
        </Field>
        <Field label="Mật khẩu mới" hint="Tối thiểu 8 ký tự">
          <input
            required
            type="password"
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          />
        </Field>
        <div className="actions end">
          <button type="button" onClick={onClose}>
            Đóng
          </button>
          <button className="primary" disabled={busy}>
            Đổi mật khẩu
          </button>
        </div>
      </form>
    </Dialog>
  )
}
