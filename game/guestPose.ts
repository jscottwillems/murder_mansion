import type { cast } from './case.ts'

type Guest = (typeof cast)[number]['id']
type Adjustment = [widthPercent: number, shiftX?: number]

// V3 cells already share a height and foot line. Match heads and shoulders
// across each cycle, ignoring the changing span of arms, skirts and capes.
// Offsets are in 320px source pixels. Both profiles use the right-facing
// cell's adjustment, with the horizontal offset reversed for the left.
const adjustments: Record<Guest, Partial<Record<number, Adjustment>>> = {
  accountant: { 5: [98, 10], 12: [96], 13: [97, 10], 14: [96] },
  antiquarian: { 5: [96], 6: [96] },
  chauffeur: { 1: [104], 5: [100, 6], 12: [96], 13: [96, 4], 14: [96] },
  columnist: { 1: [105], 5: [94, 8], 6: [96], 9: [97], 13: [96, 8] },
  correspondent: {
    4: [96], 5: [94, -5], 6: [96], 12: [90, 9], 13: [91], 14: [92],
  },
  curator: { 5: [97, 6], 8: [103], 9: [103], 12: [96, -4], 13: [100, 5], 14: [95, -4] },
  debutante: { 4: [96], 5: [96, 8], 6: [97], 13: [98, 4] },
  magician: {
    1: [106, -12], 2: [103, -9], 4: [97], 5: [102, -20], 6: [100, -21],
    8: [97], 12: [97], 13: [96], 14: [97],
  },
  surgeon: {
    0: [104], 1: [105], 5: [96, 7], 8: [92], 12: [92], 13: [92, 6],
  },
  vocalist: { 1: [106], 2: [105], 4: [95], 8: [98], 9: [97], 10: [96], 13: [95, 6], 14: [96] },
}

export function guestPose(id: Guest, face: number, walking: boolean, steps: number) {
  const row = walking ? [1, 2, 3, 2][Math.floor(steps / 19) % 4] : 0
  const cell = row * 4 + (face === 3 ? 1 : face)
  const [width, shift = 0] = adjustments[id][cell] ?? [100]
  // Only the idle row on these sheets has its side views swapped.
  const reversed = cell === 1 && (id === 'chauffeur' || id === 'correspondent' || id === 'magician')
  return {
    frame: row * 4 + (reversed ? 4 - face : face),
    width: width / 100,
    shift: face === 3 ? -shift : shift,
  }
}
