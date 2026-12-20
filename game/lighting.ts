import type { ObjectArt, rooms } from './house.ts'
import type { roomWindows } from './rain.ts'

type RoomId = (typeof rooms)[number]['id']
type Context = CanvasRenderingContext2D
type Windows = ReturnType<typeof roomWindows>
type Oval = [x: number, y: number, radiusX: number, radiusY: number]
type Pool = [...Oval, color: string]
type Lighting = {
  ambient: string
  edges: string
  lamp: string
  bulbs: Oval[]
  spill: number
  sky?: { color: string; slant: number; reach: number }
  floor: Pool[]
  accents: Pool[]
}

// Bulb positions are relative to the centre of each hanging fixture. The
// other pools use stage coordinates, like the furnishings in house.ts.
export const fixtureCenters = [91, 1009]
function chandelier(...arms: [x: number, y: number][]): Oval[] {
  return arms.flatMap(([x, y]) => [
    [-x, y, 6, 12],
    [x, y, 6, 12],
  ])
}
const lighting: Record<RoomId, Lighting> = {
  study: {
    ambient: '#ffdeb9',
    edges: '#13091e93',
    lamp: '#ffad42',
    bulbs: [[0, 83, 30, 10]],
    spill: 170,
    sky: { color: '#87baff49', slant: -0.35, reach: 1.1 },
    floor: [
      [550, 270, 342, 233, '#ff7a1c75'],
      [547, 388, 227, 148, '#ffb42d33'],
    ],
    accents: [
      [550, 159, 178, 172, '#ff741a37'],
      [190, 229, 165, 110, '#ffc35524'],
    ],
  },
  gallery: {
    ambient: '#d4d7ff',
    edges: '#0d071f88',
    lamp: '#ffcf80',
    bulbs: [
      [-30, 83, 22, 16],
      [30, 83, 22, 16],
    ],
    spill: 146,
    floor: [
      [550, 318, 384, 188, '#aea1ff32'],
      [944, 510, 150, 88, '#ffd7913c'],
    ],
    accents: [
      [164, 141, 94, 182, '#ffe4b835'],
      [940, 154, 104, 167, '#ffe0a52a'],
    ],
  },
  conservatory: {
    ambient: '#99edff',
    edges: '#00172887',
    lamp: '#ffcc76',
    bulbs: [[0, 72, 13, 22]],
    spill: 118,
    sky: { color: '#6edfff63', slant: 0.54, reach: 1.82 },
    floor: [
      [550, 308, 634, 340, '#38babf46'],
      [550, 299, 220, 94, '#78fff864'],
    ],
    accents: [
      [550, 191, 142, 157, '#55ffec42'],
      [550, 196, 75, 18, '#adfffa56'],
      [550, 325, 550, 165, '#7dfcff14'],
    ],
  },
  kitchen: {
    ambient: '#fff1cd',
    edges: '#10192370',
    lamp: '#ffdb8a',
    bulbs: [[0, 88, 11, 17]],
    spill: 255,
    sky: { color: '#aedcff45', slant: 0.28, reach: 1.32 },
    floor: [
      [555, 326, 235, 144, '#ff881c72'],
      [480, 412, 620, 272, '#ffeaa831'],
    ],
    accents: [
      [191, 399, 181, 111, '#fff0b72c'],
      [914, 203, 151, 100, '#ffdd8c29'],
    ],
  },
  dining: {
    ambient: '#ffccb3',
    edges: '#23041791',
    lamp: '#ffad39',
    bulbs: chandelier([46, 49], [38, 56], [21, 43]),
    spill: 229,
    sky: { color: '#949dff31', slant: -0.26, reach: 1.25 },
    floor: [
      [550, 240, 413, 222, '#ff9f3948'],
      [550, 406, 443, 240, '#ff651632'],
    ],
    accents: [
      [550, 211, 347, 131, '#ffbe502d'],
      [550, 418, 564, 264, '#ff561212'],
    ],
  },
  ballroom: {
    ambient: '#d9c6ff',
    edges: '#180a3690',
    lamp: '#ffe29b',
    bulbs: chandelier([45, 46], [37, 39], [24, 34]),
    spill: 272,
    sky: { color: '#a8c2ff61', slant: -0.58, reach: 1.96 },
    floor: [
      [550, 404, 528, 251, '#ba87fa51'],
      [497, 426, 299, 135, '#f9b9e434'],
    ],
    accents: [
      [552, 188, 282, 159, '#ffa8da28'],
      [930, 168, 99, 151, '#fff4b531'],
    ],
  },
  cellar: {
    ambient: '#a6bcd7',
    edges: '#030e19ad',
    lamp: '#ff9d39',
    bulbs: [[0, 73, 12, 22]],
    spill: 131,
    floor: [
      [324, 254, 239, 132, '#ff94246a'],
      [730, 365, 415, 225, '#6096bc35'],
    ],
    accents: [
      [323, 226, 125, 122, '#ff801556'],
      [323, 226, 19, 22, '#ffd36de6'],
    ],
  },
  library: {
    ambient: '#b5e6d1',
    edges: '#031d2091',
    lamp: '#ffbf52',
    bulbs: [-16, -8, 0, 8, 16].map((x) => [x, 74, 7, 13]),
    spill: 192,
    sky: { color: '#7edbdd37', slant: 0.43, reach: 1.15 },
    floor: [
      [549, 242, 237, 218, '#ffba366d'],
      [550, 427, 470, 231, '#76aa8e2b'],
    ],
    accents: [
      [579, 156, 44, 30, '#ffcb5581'],
      [546, 182, 134, 82, '#ffce5755'],
    ],
  },
  suite: {
    ambient: '#ffccdf',
    edges: '#260e3091',
    lamp: '#ffaf85',
    bulbs: [[0, 67, 49, 28]],
    spill: 246,
    sky: { color: '#b5b5ff4c', slant: 0.47, reach: 1.54 },
    floor: [
      [550, 263, 490, 363, '#ff86a346'],
      [928, 472, 272, 169, '#ed9bc646'],
    ],
    accents: [
      [551, 146, 174, 180, '#ffb99732'],
      [162, 151, 105, 144, '#ffb5ba32'],
    ],
  },
}

// Sample once on entry. Most dust is faint, with a few more motes visible
// in the light below each fixture and in the shafts from the windows.
export function roomDust(id: RoomId, windows: Windows) {
  function mote(x: number, y: number, color: string, opacity: number) {
    const depth = Math.random()
    return {
      x, y, color, opacity,
      radius: 0.55 + depth * 0.65,
      drift: 12 + depth * 16,
      speed: 0.14 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
    }
  }
  const light = lighting[id]
  const dust = Array.from({ length: 84 }, () =>
    mote(Math.random() * 1100, Math.random() * 600, '#fff1ce', 0.32),
  )
  for (const x of fixtureCenters) {
    for (let i = 0; i < 9; i++)
      dust.push(mote(x + (Math.random() - 0.5) * light.spill, 95 + Math.random() * 165, '#ffe5a8', 0.52))
  }
  if (light.sky) {
    for (const { center } of windows) {
      for (let i = 0; i < 4; i++) {
        const y = 130 + Math.random() * 180
        const x = center + (y - 215) * light.sky.slant + (Math.random() - 0.5) * 106
        dust.push(mote(x, y, '#e3f4ff', 0.42))
      }
    }
  }
  return dust
}

export function drawDust(c: Context, dust: ReturnType<typeof roomDust>, t: number) {
  c.save()
  for (const m of dust) {
    const a = t * m.speed + m.phase
    const x = m.x + m.drift * Math.sin(a) + 4 * Math.sin(a * 2.3)
    const y = m.y + m.drift * Math.cos(a * 0.73) + 3 * Math.sin(a * 1.9)
    c.fillStyle = m.color
    c.globalAlpha = m.opacity * (0.6 + 0.4 * Math.sin(a * 2.1 + m.phase))
    c.beginPath()
    c.arc(x, y, m.radius, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

function pool(c: Context, x: number, y: number, rx: number, ry: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}

// Project the light onto the floor. A fainter copy of the rim travels out
// from the landing spot, leaving the centre fixed for precise clicks.
export function drawDestination(c: Context, x: number, y: number, age: number, opacity: number) {
  const phase = (age / 1.5) % 1
  const depth = 1 + (y - 430) * 0.0006
  c.save()
  c.translate(x, y)
  c.scale(depth, depth)
  c.globalCompositeOperation = 'screen'
  c.globalAlpha = opacity
  pool(c, 0, -4, 50, 24, '#ffb64784')

  c.save()
  c.scale(1, 0.4)
  const ring = c.createRadialGradient(0, 0, 0, 0, 0, 54)
  ring.addColorStop(0, '#ffad3700')
  ring.addColorStop(0.32, '#ffad3724')
  ring.addColorStop(0.43, '#ffc45790')
  ring.addColorStop(0.5, '#fff5cafa')
  ring.addColorStop(0.55, '#ffda7bad')
  ring.addColorStop(0.66, '#ffae3740')
  ring.addColorStop(1, '#ff922000')
  c.fillStyle = ring
  c.fillRect(-54, -54, 108, 108)
  if (phase) {
    const spread = 1 + 0.95 * phase
    c.scale(spread, spread)
    c.globalAlpha = opacity * 0.65 * Math.sin(phase * Math.PI) * (1 - phase)
    c.fillRect(-54, -54, 108, 108)
  }
  c.restore()

  // A few glints of dust catch the light above the ring.
  for (let i = 0; i < 6; i++) {
    const rise = (phase + i * 0.38) % 1
    c.globalAlpha = opacity * Math.sin(rise * Math.PI)
    pool(c, 23 * Math.cos(i * 2.4 + rise * 0.4), -3 - 25 * rise, 1.6, 2.6, '#fff3b9')
  }
  c.restore()
}

// Reflect the actual panes into the floor, fading and softening the leadwork
// with distance. Use the overlay as scratch space before painting the lamps.
function moonlight(c: Context, mask: Context, windows: Windows, sky: NonNullable<Lighting['sky']>) {
  mask.save()
  mask.setTransform(1, 0, -sky.slant, -sky.reach, sky.slant * 215, 215 + sky.reach * 215)
  mask.fillStyle = sky.color
  for (const { panes } of windows) mask.fill(panes)
  mask.restore()
  mask.save()
  mask.globalCompositeOperation = 'destination-in'
  const fade = mask.createLinearGradient(0, 215, 0, 215 + sky.reach * 215)
  fade.addColorStop(0, '#fff')
  fade.addColorStop(1, '#ffffff00')
  mask.fillStyle = fade
  mask.fillRect(0, 0, 1100, 600)
  mask.restore()
  c.save()
  c.filter = 'blur(5px)'
  c.drawImage(mask.canvas, 0, 0)
  c.restore()
  mask.clearRect(0, 0, 1100, 600)
  for (const { center } of windows) pool(c, center, 123, 116, 198, sky.color)
}

// Bake the same light into each frame of a furnishing, preserving its alpha.
// This lets an actor pass in front of the light or behind the lit furnishing.
export function lightProp(img: HTMLImageElement, p: ObjectArt, lift: number, lighting: HTMLCanvasElement) {
  const sheet = document.createElement('canvas')
  const w = Math.ceil(p.w * 1.5)
  sheet.width = w * p.frames
  sheet.height = Math.ceil(p.h * 1.5)
  const c = sheet.getContext('2d')!
  c.drawImage(img, 0, 0, sheet.width, sheet.height)
  c.globalCompositeOperation = 'source-atop'
  for (let i = 0; i < p.frames; i++) {
    c.drawImage(lighting, p.x - p.w / 2, p.y - p.h + lift, p.w, p.h, i * w, 0, w, sheet.height)
  }
  return sheet
}

// Build once per room. Only the scenery receives the light overlay.
export function lightRoom(c: Context, front: Context, id: RoomId, windows: Windows) {
  const light = lighting[id]
  front.clearRect(0, 0, 1100, 600)
  c.save()
  c.globalCompositeOperation = 'multiply'
  c.fillStyle = light.ambient
  c.fillRect(0, 0, 1100, 600)
  c.globalCompositeOperation = 'screen'
  if (light.sky) moonlight(c, front, windows, light.sky)
  for (const p of light.floor) pool(c, ...p)
  if (id === 'gallery') {
    for (const x of [350, 550, 750]) {
      pool(c, x, 217, 139, 60, '#ffcb704d')
      front.save()
      front.filter = 'blur(12px)'
      front.fillStyle = '#ffda8528'
      front.beginPath()
      front.moveTo(x - 21, -30)
      front.lineTo(x + 21, -30)
      front.lineTo(x + 88, 167)
      front.quadraticCurveTo(x, 220, x - 88, 167)
      front.fill()
      front.restore()
    }
  }
  const shade = front.createRadialGradient(550, 310, 206, 550, 310, 637)
  shade.addColorStop(0, light.edges.slice(0, 7) + '00')
  shade.addColorStop(1, light.edges)
  front.fillStyle = shade
  front.fillRect(0, 0, 1100, 600)
  for (const p of light.accents) pool(front, ...p)
  for (const x of fixtureCenters) {
    pool(c, x, 200, light.spill, 285, light.lamp + '40')
    pool(c, x, 317, light.spill * 1.4, 144, light.lamp + '2b')
    pool(front, x, 72, light.spill * 0.8, 157, light.lamp + '46')
    if (id === 'ballroom') pool(front, x, 61, 64, 47, '#ffe59979')
    for (const [dx, y, rx, ry] of light.bulbs) {
      pool(front, x + dx, y, rx * 2, ry * 2, light.lamp + '6e')
      pool(front, x + dx, y, rx, ry, '#fff6c5e9')
    }
  }
  c.restore()
}
