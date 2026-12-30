import { expect, it } from 'vitest'
import { shiftInput } from '../../src/shared/schemas'
import { overlaps } from '../../src/shared/shifts'

it.each(['trưa', '10:60 - 13:00', '25:00 - 26:00', '11:00 - 11:00', '20:00 - 01:00'])(
  'TC-U-21 từ chối giờ ca không hợp lệ %s',
  (time) => {
    expect(shiftInput.safeParse({ name: 'Ca thử', time }).success).toBe(false)
  }
)

it.each([
  ['7:00–10:00', false],
  ['14:00 - 17:00', false],
  ['09:00 - 10:01', true],
  ['10:00-14:00', true],
  ['12:00 - 13:00', true],
  ['09:00 - 16:00', true],
  ['giờ cũ không xác định', true]
] as const)('TC-U-22 kiểm tra hai chiều giữa ca Trưa và %s', (time, expected) => {
  expect(overlaps('10:00 - 14:00', time)).toBe(expected)
  expect(overlaps(time, '10:00 - 14:00')).toBe(expected)
})
