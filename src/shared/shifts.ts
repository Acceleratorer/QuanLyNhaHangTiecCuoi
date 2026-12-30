// Khoảng giờ trong cùng một ngày. Hai ca chạm nhau ở giờ giao ca vẫn hợp lệ.
export function shiftRange(time: string) {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)\s*[-–]\s*([01]?\d|2[0-3]):([0-5]\d)$/.exec(time.trim())
  if (!match) return null
  const start = Number(match[1]) * 60 + Number(match[2])
  const end = Number(match[3]) * 60 + Number(match[4])
  return start < end ? { start, end } : null
}

export function overlaps(first: string, second: string): boolean {
  const a = shiftRange(first)
  const b = shiftRange(second)
  // Giờ cũ dạng văn bản không đọc được thì không thể khẳng định sảnh trống.
  return !a || !b || (a.start < b.end && b.start < a.end)
}

export function conflictsWithBooking(
  shift: { id: number; time: string },
  booking: { shiftId: number; shiftTime: string }
): boolean {
  return booking.shiftId === shift.id || overlaps(shift.time, booking.shiftTime)
}
