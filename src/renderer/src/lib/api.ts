// Gọi main process qua window.api và hook tải dữ liệu.
import { useCallback, useEffect, useState } from 'react'
import type { Bridge, Channel, Input, Output, Result } from '../../../shared/api'

declare global {
  interface Window {
    api: Bridge
  }
}

/** Lấy dữ liệu trong kết quả hoặc ném lỗi có thông điệp hiển thị được. */
export function unwrap<T>(result: Result<T>): T {
  if (!result.ok) throw new Error(result.error)
  return result.data
}

export const call = async <C extends Channel>(channel: C, input: Input<C>): Promise<Output<C>> =>
  unwrap(await window.api.call(channel, input))

export const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

/** Tải dữ liệu theo kênh; input là null thì chưa tải. Gọi reload sau khi ghi dữ liệu. */
export function useQuery<C extends Channel>(channel: C, input: Input<C> | null) {
  const key = input === undefined ? '' : JSON.stringify(input)
  const [version, setVersion] = useState(0)
  const [state, setState] = useState<{ data?: Output<C>; error?: string }>({})

  useEffect(() => {
    if (key === 'null') return
    let alive = true
    call(channel, (key ? JSON.parse(key) : undefined) as Input<C>)
      .then((data) => alive && setState({ data }))
      .catch((error: unknown) => alive && setState({ error: messageOf(error) }))
    return () => {
      alive = false
    }
  }, [channel, key, version])

  const reload = useCallback(() => setVersion((value) => value + 1), [])
  return { ...state, reload }
}

/** Chạy một thao tác ghi: khóa nút khi đang chạy và giữ thông báo lỗi. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const run = async (action: () => Promise<void>): Promise<void> => {
    setBusy(true)
    setError(undefined)
    try {
      await action()
    } catch (reason) {
      setError(messageOf(reason))
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run }
}
