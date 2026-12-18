// Coordinates in the original 320px detective cells, independent of WebP size.
// One step moves the body from behind the supporting ankle to in front of it.
const reach = 58
export const stride = 4 * reach
export const cellSize = 320

export function foot(phase: number) {
  if (phase < 0.5) return { x: reach - phase * stride, lift: 0 }
  const swing = (phase - 0.5) * Math.PI * 2
  return {
    x: -reach * Math.cos(swing) - 14 * Math.sin(swing),
    lift: 12 * Math.sin(swing) * (1 + 0.45 * Math.cos(swing)),
  }
}

// Masks follow the painted coat hems and sleeve in walk cells 4, 5 and 6.
// Keep a single upper body per view so the light never changes hands mid-step.
const profile =
  'M90 0 H230 V186 H182 L172 177 L168 177 L163 218 L161 234 Q130 229 106 216 L117 197 L135 196 L138 132 L150 104 L125 87 Z'
const sleeve = 'M99 87 L140 87 L150 95 L150 105 L137 134 L133 173 L132 194 L102 194 Z'
const front = 'M85 0 H230 V240 H191 L185 218 L179 190 L162 204 L143 196 L134 219 L128 232 H85 Z'
const back = 'M85 0 H230 V221 L177 227 L150 228 L85 223 Z'

// Construct paths lazily since the asset packer also imports this module in Node.
const masks = new Map<string, Path2D>()
function path(mask: string) {
  if (!masks.has(mask)) masks.set(mask, new Path2D(mask))
  return masks.get(mask)!
}

export function drawWalk(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  face: number,
  travel: number,
  h: number,
) {
  const size = img.naturalWidth / 4
  const side = face === 1 || face === 3
  const column = side ? 1 : face
  const phase = (travel / stride) % 1
  const wave = Math.cos(phase * Math.PI * 2)
  const bob = 7 * wave * wave
  c.save()
  c.scale((face === 3 ? -h : h) / cellSize, h / cellSize)
  c.translate(-160, -292)

  function paint(mask: string, cell = column) {
    c.save()
    c.clip(path(mask))
    c.drawImage(img, cell * size, size, size, size, 0, 0, cellSize, cellSize)
    c.restore()
  }

  function leg(t: number) {
    const { x, lift } = foot(t)
    // Solve the two equal leg segments from hip to ankle. The knee folds
    // forward on the recovery step while the other shoe stays on the floor.
    const y = 122 - bob - lift - Math.max(0, -x - 25) * 0.31
    // Allow for foreshortening as the legs pass under the coat.
    const length = 123 + 6 * (x / reach) ** 2
    const bend = Math.acos(Math.min(1, Math.hypot(x, y) / length))
    const angle = -Math.atan2(x, y)
    c.save()
    c.translate(154, 151 + bob)
    c.rotate(angle - bend)
    c.translate(0, length / 2)
    c.save()
    c.clip(path('M-16 -65 H16 V0 A16 16 0 0 1 -16 0 Z'))
    c.scale(1.12, 1.65)
    c.rotate(0.35)
    c.translate(-190, -248)
    paint('M165 204 L190 198 L216 258 L172 269 Z')
    c.restore()
    c.rotate(2 * bend)
    c.translate(0, length / 2)
    c.save()
    c.clip(path('M-15 0 V-64 A15 15 0 0 1 15 -64 V0 Z'))
    c.scale(1.04, 1.14)
    c.rotate(0.35)
    c.translate(-199, -272)
    paint('M165 197 H194 L220 263 L187 279 Z')
    c.restore()
    c.rotate(0.39 - Math.min(0.58, angle + bend) * 0.65)
    c.translate(-199, -272)
    paint('M177 268 Q190 255 211 260 L247 268 L247 298 H185 Z')
    c.restore()
  }

  const opposite = (phase + 0.5) % 1
  if (side) {
    leg(opposite)
    leg(phase)
    c.translate(0, bob)
    // The back of the same coat supplies the fabric behind the moving sleeve.
    c.save()
    c.translate(-6, 0)
    paint('M135 90 H158 V201 H120 L130 144 Z', 2)
    c.restore()
    paint(profile)
    // Swing the near arm opposite its leg, pivoting at the shoulder.
    c.translate(140, 98)
    c.rotate(-0.28 * (1 - wave))
    c.translate(-140, -98)
    paint(sleeve)
  } else {
    for (const sign of [-1, 1]) {
      const { x, lift } = foot(sign < 0 ? phase : opposite)
      const depth = (face === 0 ? x : -x) / reach
      c.save()
      c.translate(160 + sign * 13, 292 + 10 * depth - lift)
      c.scale(sign * (face === 0 ? -1 : 1), 1)
      c.translate(face === 0 ? -151 : -169, -292)
      paint(face === 0 ? 'M141 175 H165 V295 H130 Z' : 'M157 198 H187 V295 H155 Z')
      c.restore()
    }
    c.translate(160, 160 + bob)
    c.rotate(wave * 0.021)
    c.translate(-160, -160)
    paint(face === 0 ? front : back)
  }
  c.restore()
}
