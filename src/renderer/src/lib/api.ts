// Gọi main process qua window.api và hook tải dữ liệu.
import { useCallback, useEffect, useMemo, useState } from 'react'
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
  // Mỗi lần đổi tham số hoặc tải lại có một định danh mới, kể cả khi quay lại giá trị cũ.
  const request = useMemo(() => ({ channel, key, version }), [channel, key, version])
  const [state, setState] = useState<{ request: typeof request; data?: Output<C>; error?: string }>()

  useEffect(() => {
    if (request.key === 'null') return
    let alive = true
    call(request.channel, (request.key ? JSON.parse(request.key) : undefined) as Input<C>)
      .then((data) => alive && setState({ request, data }))
      .catch((error: unknown) => alive && setState({ request, error: messageOf(error) }))
    return () => {
      alive = false
    }
  }, [request])

  const reload = useCallback(() => setVersion((value) => value + 1), [])
  const current = request.key !== 'null' && state?.request === request ? state : undefined
  return { data: current?.data, error: current?.error, reload }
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
