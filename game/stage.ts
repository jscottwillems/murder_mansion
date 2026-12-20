import { diningRoom, rooms, distance, type Point, type ObjectArt } from './house.ts'
import { cast, evidence, guestName, type Run } from './case.ts'
import { night, occupants } from './night.ts'
import { open, route } from './path.ts'
import { cellSize, drawWalk, stride } from './walk.ts'
import { guestPose } from './guestPose.ts'
import { drawGlass, drawRain, roomWindows } from './rain.ts'
import { drawDestination, drawDust, fixtureCenters, lightProp, lightRoom, roomDust } from './lighting.ts'
import { cellarRats } from './rats.ts'
import type { Sound } from './audio.ts'

const cache = new Map<string, HTMLImageElement>()
function art(path: string, low = false) {
  if (!cache.has(path)) {
    const image = new Image()
    image.fetchPriority = low ? 'low' : 'auto'
    image.src = './assets/' + path.replace('.png', '.webp')
    cache.set(path, image)
  }
  return cache.get(path)!
}
export const sheet = (g: number) =>
  'characters/' + (g < 0 ? 'detective-atlas-v2' : cast[g].id + '-atlas-v3') + '.png'
export const butlerArt = 'characters/butler.png'
const butlerHeight = 178
export function sceneArt(s: Run, i: number) {
  const room = rooms[i]
  const list = [
    sheet(-1),
    ...occupants(s, i).map(sheet),
    ...room.items.map((p) => p.path),
    'lighting/' + room.id + '-ceiling-' + room.light + '.png',
    'floors/' + room.id + '.png',
    'decor/sprites/suite/aubusson-rug.png',
    'walls/' + room.id + '.png',
  ]
  if (s.scene === i) list.push(sheet(s.victim))
  if (i === diningRoom) list.push(butlerArt)
  for (const d of night(s).deaths) if (d.room === i) list.push(sheet(d.guest))
  return list
}
export async function prepare(s: Run, i: number) {
  const loaded = await Promise.allSettled(sceneArt(s, i).map((path) => art(path).decode()))
  if (loaded.some((result) => result.status === 'rejected')) throw new Error('Artwork unavailable')
}
let batch = 0
export async function warm(s: Run) {
  const current = ++batch
  const candidates = [s.room - 1, s.room + 1, s.room - 3, s.room + 3].filter((i) => rooms[i])
  // Preload portraits and the nearest rooms sequentially at low priority.
  const queue = [...s.order.map(sheet), ...candidates.flatMap((i) => sceneArt(s, i))]
  for (const path of queue) {
    if (batch !== current) return
    if (!cache.has(path))
      await art(path, true)
        .decode()
        .catch(() => {})
  }
}
export type Target = Point & {
  id: number
  kind: 'body' | 'search' | 'ask' | 'butler'
  name: string
  top: number
  w: number
  done: boolean
  hot: boolean
}
// Hit-test in the same depth order as the scene. A guest standing in
// front of the table should receive the click, even as the guest moves.
export function hitTarget(markers: Target[], p: Point) {
  let front = -1
  markers.forEach((m, i) => {
    if (Math.abs(p.x - m.x) >= m.w / 2 + 8 || p.y < m.top - 28 || p.y > m.y + 8) return
    if (front === -1 || m.y >= markers[front].y) front = i
  })
  return front
}
const places = [
  { x: 745, y: 422 },
  { x: 351, y: 409 },
  { x: 548, y: 470 },
]
export function targets(s: Run, positions: Point[] = places): Target[] {
  const r = s.room
  const list: Target[] = rooms[r].items.slice(0, 4).map((p, i) => {
    const id = 4 * r + i
    return {
      ...p,
      id,
      kind: 'search',
      top: p.y - p.h * 0.76,
      done: s.searched.includes(id),
      hot: false,
    }
  })
  occupants(s, r).forEach((g, i) =>
    list.push({
      x: positions[i].x,
      y: positions[i].y,
      id: g,
      kind: 'ask',
      name: guestName(s, g),
      w: 90,
      top: positions[i].y - 151,
      done: s.asked.includes(g),
      hot: s.mode !== 0 && s.body && s.witnesses.some((v, i) => v === g && !evidence(s)[i + 1]),
    }),
  )
  const body =
    s.scene === r ? { guest: s.victim, examined: s.body } : night(s).deaths.find((d) => d.room === r)
  if (body)
    list.push({
      x: 473,
      y: 433,
      top: 364,
      w: 172,
      id: body.guest,
      kind: 'body',
      name: guestName(s, body.guest),
      done: body.examined,
      hot: true,
    })
  // Staff have no cast index, guest movement or entry in the suspect register.
  if (r === diningRoom)
    list.push({
      kind: 'butler', id: -2, name: 'Mr Pritchard', x: 896, y: 512, top: 512 - butlerHeight - 32, w: 75,
      done: false, hot: false,
    })
  return list
}

function direction(dx: number, dy: number) {
  // Diagonal steps can differ by a rounding error as we cross the room.
  return Math.abs(dx) > Math.abs(dy) + 0.001 ? (dx > 0 ? 1 : 3) : dy > 0 ? 0 : 2
}
const heroSize = (y: number) => 176 + (y - 430) * 0.09

function drawChampagne(c: CanvasRenderingContext2D, p: ObjectArt, lift: number, t: number) {
  c.save()
  c.translate(p.x - p.w / 2, p.y - p.h + lift)
  // The top coupe is slightly left of centre in the 122 × 216 stage artwork.
  c.scale(p.w / 122, p.h / 216)
  c.lineWidth = 0.65
  c.strokeStyle = '#a95e13'
  let i = 0
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col <= row; col++, i++) {
      const x = 60 + (col - row / 2) * 15
      const y = 13 + row * 21.8
      // Stagger the bubbles so they rise and fade independently at each rim.
      for (const side of [-1, 1]) {
        const rise = (t * (1.2 + (i % 5) * 0.13) + i * 0.38 + (side + 1) / 4) % 1
        c.globalAlpha = Math.sin(rise * Math.PI)
        c.fillStyle = side < 0 ? '#fffef2' : '#ffeb83'
        c.beginPath()
        c.arc(x + side * (1.5 + rise), y - rise * 14, side < 0 ? 1.6 : 1.1, 0, Math.PI * 2)
        c.fill()
        c.stroke()
      }
    }
  }
  c.restore()
}

// Different blocking for each performer, with pauses and turns between walks.
// Waypoints are offsets from the interview position, followed by facing and hold.
const routines: number[][][] = [
  [
    [0, 0, 0, 3],
    [52, 0, 1, 1],
    [0, 0, 3, 1],
    [-42, 0, 3, 1],
  ],
  [
    [-30, -38, 2, 3],
    [28, -38, 2, 2],
    [0, 4, 0, 4],
  ],
  [
    [-80, 10, 3, 1],
    [65, 10, 1, 1],
  ],
  [
    [5, 0, 3, 1],
    [-56, 18, 0, 3],
    [18, 10, 1, 2],
  ],
  [
    [30, 44, 0, 2],
    [-60, -27, 2, 1],
    [-55, 38, 3, 2],
  ],
  [
    [-56, -44, 2, 4],
    [43, -42, 2, 4],
    [0, 0, 0, 1],
  ],
  [
    [-51, 9, 0, 1],
    [0, -25, 1, 0.4],
    [50, 9, 0, 1],
    [0, 30, 3, 0.4],
  ],
  [
    [0, 0, 0, 2],
    [0, 0, 1, 0.18],
    [0, 0, 2, 0.18],
    [0, 0, 3, 0.18],
    [0, 0, 0, 1],
    [-55, 0, 0, 1],
  ],
  [
    [0, -10, 3, 4],
    [-20, 12, 0, 3],
    [10, 32, 1, 2],
  ],
  [
    [-40, 0, 0, 2],
    [-22, -12, 1, 0.4],
    [40, 0, 0, 2],
    [25, 12, 3, 0.4],
  ],
]
type Actor = Point & { face: number; steps: number; walking: boolean }
// Work in stage pixels, independent of source PNG dimensions. Find the bottom
// of each opaque column so the shadow touches individual feet on angled pieces.
// Bake the contact strip and diffuse shadow once per prop, never per frame.
function ground(p: ObjectArt, img: HTMLImageElement) {
  const w = p.w,
    h = p.h
  const surface = document.createElement('canvas')
  surface.width = w + 100
  surface.height = h + 96
  const c = surface.getContext('2d')!
  // Wall-mounted pieces cast their silhouette a little below the frame.
  if (p.y < 200 || p.path.includes('cookware-rack')) {
    c.filter = 'brightness(0) blur(4px)'
    c.globalAlpha = 0.75
    c.drawImage(img, 0, 0, img.width / p.frames, img.height, 50, 5, w, h)
    return { surface, lift: 0 }
  }
  c.drawImage(img, 0, 0, img.width / p.frames, img.height, 0, 0, w, h)
  const pixels = c.getImageData(0, 0, w, h).data
  const edges: number[] = []
  for (let x = 0; x < w; x++) {
    let y = h - 1
    while (y > 0 && pixels[(y * w + x) * 4 + 3] < 100) y--
    edges.push(y)
  }
  const bottom = Math.max(...edges) + 1
  const left = edges.findIndex((y) => y > bottom - h * 0.27)
  const right = w - 1 - [...edges].reverse().findIndex((y) => y > bottom - h * 0.27)
  const breadth = Math.max(20, right - left)
  const center = 50 + (left + right) / 2
  c.clearRect(0, 0, surface.width, surface.height)
  const lift = h - bottom
  c.fillStyle = 'rgba(7,3,6,.58)'
  c.filter = 'blur(10px)'
  c.beginPath()
  c.ellipse(center, h - Math.min(24, h * 0.11), breadth * 0.57, Math.min(28, h * 0.16), 0, 0, 2 * Math.PI)
  c.fill()
  c.filter = 'blur(3px)'
  c.fillStyle = '#07030a'
  c.beginPath()
  edges.forEach((y, x) => {
    if (bottom - y < Math.min(59, h * 0.31)) c.rect(x + 50, y + lift - 5, 1, 9)
  })
  c.fill()
  return { surface, lift }
}
const actor = (x: number, y: number): Actor => ({ x, y, face: 0, steps: 0, walking: false })
export class Stage {
  private c: CanvasRenderingContext2D
  private backdrop = document.createElement('canvas')
  private lighting = document.createElement('canvas')
  private litProps = new Map<ObjectArt, HTMLCanvasElement>()
  private backgroundReady = false
  private shadows = new Map<ObjectArt, ReturnType<typeof ground>>()
  private hero = actor(591, 551)
  private nextFootfall = 0
  private guests: { id: number; actor: Actor; pause: number; waypoint: number }[] = []
  private path: Point[] = []
  private destination?: { point: Point; age: number; opacity: number }
  private pending?: Target
  private pose = 0
  private t = 0
  private sound: Sound
  private select: (target: Target) => void
  private room = -1
  private windows: ReturnType<typeof roomWindows> = []
  private dust: ReturnType<typeof roomDust> = []
  private rats: ReturnType<typeof cellarRats> = []
  private current?: Run
  keys = new Set<string>()
  hover = -1
  markers: Target[] = []
  constructor(canvas: HTMLCanvasElement, sound: Sound, select: (target: Target) => void) {
    this.c = canvas.getContext('2d')!
    this.backdrop.width = canvas.width
    this.backdrop.height = canvas.height
    this.lighting.width = 1100
    this.lighting.height = 600
    this.sound = sound
    this.select = select
  }
  cancel() {
    this.keys.clear()
    this.pending = undefined
    this.path = []
    this.destination = undefined
    this.pose = 0
    this.hero.walking = false
    this.nextFootfall = this.hero.steps
  }
  sync(s: Run) {
    const entering = this.room !== s.room || this.current !== s
    if (entering) {
      this.current = s
      this.hero = actor(591, 547)
      this.room = s.room
      this.windows = roomWindows(rooms[s.room].id)
      this.dust = roomDust(rooms[s.room].id, this.windows)
      this.rats = rooms[s.room].id === 'cellar' ? cellarRats() : []
      this.backgroundReady = false
      this.cancel()
      this.hover = -1
    }
    this.guests = occupants(s, s.room).map((id, i) => {
      const existing = !entering && this.guests.find((g) => g.id === id)
      if (existing) return existing
      const { x, y } = places[i]
      return { id, actor: actor(x, entering ? y : 569), pause: entering ? 1.5 : 0, waypoint: 0 }
    })
    this.hover = -1
    this.markers = targets(
      s,
      this.guests.map((g) => g.actor),
    )
  }
  go(p: Point, item?: Target) {
    if (this.pose) return
    this.pending = item
    let destination = p
    if (item) {
      const offset =
        item.kind === 'body' ? 107 : item.kind === 'butler' ? 73 : item.kind === 'ask' ? -83 : item.x < 350 ? 87 : item.x > 820 ? -85 : 0
      destination = { x: item.x + offset, y: item.y + (item.kind === 'butler' ? -69 : item.kind === 'ask' ? 18 : 55) }
    }
    this.path = route(this.room, this.hero, destination)
    const point = this.path.at(-1)
    this.destination = point && { point, age: 0, opacity: 1 }
  }
  hit(p: Point) {
    return hitTarget(this.markers, p)
  }
  pinVisible(m: Target) {
    if (m.kind === 'body' || m.kind === 'butler' || this.markers[this.hover] === m) return true
    // Measure from the nearest point along the base, including the ends of long tables.
    const dx = Math.max(0, Math.abs(this.hero.x - m.x) - m.w / 2)
    return Math.hypot(dx, this.hero.y - m.y) <= 110
  }
  nearest() {
    return [...this.markers].sort((a, b) => distance(a, this.hero) - distance(b, this.hero))[0]
  }
  private move(a: Actor, b: Point, amount: number) {
    const d = distance(a, b)
    if (d < 0.01) return true
    if (amount <= 0) return false
    a.walking = true
    a.face = direction(b.x - a.x, b.y - a.y)
    a.steps += Math.min(d, amount) * (a === this.hero ? cellSize / heroSize(a.y) : 1)
    a.x += (b.x - a.x) * Math.min(1, amount / d)
    a.y += (b.y - a.y) * Math.min(1, amount / d)
    return d <= amount
  }
  private update(dt: number) {
    const a = this.hero
    a.walking = false
    if (this.pose > 0) {
      const old = this.pose
      this.pose = Math.max(0, this.pose - dt)
      if (old > 0.48 && this.pose <= 0.48) this.sound.cue('note')
      if (!this.pose && this.pending) {
        const p = this.pending
        this.pending = undefined
        this.select(p)
      }
      return
    }
    const pressed = (k: string) => Number(this.keys.has(k))
    const x = pressed('d') - pressed('a'),
      y = pressed('s') - pressed('w')
    if (x || y) {
      this.path = []
      this.destination = undefined
      this.pending = undefined
      const travel = 185 * dt
      const speed = travel / Math.hypot(x, y)
      const next = { x: a.x + x * speed, y: a.y + y * speed }
      if (!open(this.room, { x: next.x, y: a.y })) next.x = a.x
      if (!open(this.room, next)) next.y = a.y
      this.move(a, next, travel)
    } else if (this.path.length) {
      let remaining = 205 * dt
      while (remaining > 0 && this.path.length) {
        const step = distance(a, this.path[0])
        if (this.move(a, this.path[0], remaining)) this.path.shift()
        remaining -= step
      }
    } else if (this.pending) {
      const p = this.pending
      a.face = direction(p.x - a.x, p.y - a.y)
      if (p.kind === 'ask' || p.kind === 'butler' || p.done) {
        this.pending = undefined
        this.select(p)
      } else {
        this.sound.cue(p.kind === 'body' ? 'cloth' : rooms[this.room].items[p.id % 4].sound)
        this.pose = 0.94
      }
    }
    this.guests.forEach((guest, i) => {
      const { id, actor: b } = guest
      b.walking = false
      if ((this.pending?.kind === 'ask' && this.pending.id === id) || this.hover === i + 4) {
        b.face = direction(a.x - b.x, a.y - b.y)
        return
      }
      const sequence = routines[id]
      const [dx, dy, face, hold] = sequence[guest.waypoint]
      const spot = places[i]
      const to = { x: spot.x + dx * (i === 0 ? 1 : 0.55), y: spot.y + dy }
      if (guest.pause > 0) guest.pause -= dt
      else if (this.move(b, to, 70 * cast[id].gait * dt)) {
        b.face = face
        guest.pause = hold
        guest.waypoint = (guest.waypoint + 1) % sequence.length
      }
    })
  }
  private glow(x: number, y: number, r: number, color: string) {
    const c = this.c,
      v = c.createRadialGradient(x, y, 0, x, y, r)
    v.addColorStop(0, color)
    v.addColorStop(1, 'transparent')
    c.fillStyle = v
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  private base() {
    const c = this.backdrop.getContext('2d')!,
      r = rooms[this.room]
    c.setTransform(1.5, 0, 0, 1.5, 0, 0)
    const box = (x: number, y: number, w: number, h: number, f: string) => {
      c.fillStyle = f
      c.fillRect(x, y, w, h)
    }
    box(0, 0, 1100, 600, r.paint)
    const floor = art('floors/' + r.id + '.png')
    const wall = art('walls/' + r.id + '.png')
    const ready = [floor, wall].every((image) => image.complete && image.naturalWidth)
    if (ready) {
      c.drawImage(wall, 0, 0, 1100, 216)
      // Keep the painted recesses in shadow behind the practical lights and props.
      const shadow = c.createLinearGradient(0, 0, 0, 215)
      shadow.addColorStop(0, '#09081566')
      shadow.addColorStop(0.4, '#09081531')
      shadow.addColorStop(0.8, '#09081548')
      shadow.addColorStop(1, '#09081591')
      c.fillStyle = shadow
      c.fillRect(0, 0, 1100, 216)
      for (const window of this.windows) drawGlass(c, window)
      for (let x = 0; x < 3; x++)
        for (let y = 0; y < 2; y++) {
          c.save()
          c.translate((x + (x % 2)) * 367, 215 + (y + (y % 2)) * 245)
          c.scale(x % 2 ? -1 : 1, y % 2 ? -1 : 1)
          c.drawImage(floor, 3, 3, floor.width - 6, floor.height - 6, 0, 0, 368, 246)
          c.restore()
        }
      box(0, 215, 1100, 385, '#0c0b1733')
    }
    const rug = art('decor/sprites/suite/aubusson-rug.png')
    if ([0, 4, 7, 8].includes(this.room) && rug.complete && rug.naturalWidth) {
      c.save()
      c.translate(550, 430)
      c.rotate(Math.PI / 2)
      c.globalAlpha = 0.71
      c.drawImage(rug, -145, -304, 290, 608)
      c.restore()
    }
    const shade = c.createLinearGradient(0, 205, 0, 340)
    shade.addColorStop(0, '#060209ad')
    shade.addColorStop(1, '#07040b00')
    c.fillStyle = shade
    c.fillRect(0, 211, 1100, 130)
    const lighting = this.lighting.getContext('2d')!
    lightRoom(c, lighting, r.id, this.windows)
    const fixture = art('lighting/' + r.id + '-ceiling-' + r.light + '.png')
    if (fixture.naturalWidth) {
      // Keep the fixtures above tall furnishings but behind the cast.
      const w = (fixture.width / fixture.height) * 109
      lighting.save()
      lighting.globalCompositeOperation = 'destination-over'
      for (const x of fixtureCenters) lighting.drawImage(fixture, x - w / 2, -9, w, 109)
      lighting.restore()
    }
    c.drawImage(this.lighting, 0, 0)
    this.litProps.clear()
    this.backgroundReady = !!(ready && rug.complete && rug.naturalWidth && fixture.naturalWidth)
  }
  private shadow(x: number, y: number, w: number) {
    const c = this.c
    c.save()
    c.translate(x, y)
    c.scale(1, 0.24)
    this.glow(0, 0, w, '#030106eb')
    c.restore()
  }
  private person(g: number, a: Actor, dead = false) {
    const c = this.c,
      img = art(sheet(g))
    if (!img.naturalWidth) return
    const size = img.naturalWidth / 4
    // Prone figures are already scaled and centered in frame 16 by the packer.
    const h = g === -1 ? heroSize(a.y) : 165 + (a.y - 430) * 0.09
    this.shadow(a.x, a.y, dead ? 116 : 56)
    c.save()
    c.translate(a.x, a.y)
    if (g === -1 && a.walking && !this.pose) {
      drawWalk(c, img, a.face, a.steps, h)
      c.restore()
      return
    }
    let frame = a.face,
      width = h,
      shift = 0
    if (dead) frame = 16
    else if (g === -1) {
      if (frame % 2) frame = 4 - frame
      if (this.pose) frame = this.pose > 0.48 ? 14 : 15
    } else {
      const pose = guestPose(cast[g].id, a.face, a.walking, a.steps)
      frame = pose.frame
      width = h * pose.width
      shift = (h * pose.shift) / cellSize
    }
    if (!dead && !a.walking && !this.pose)
      c.rotate(Math.sin(this.t * (g < 0 ? 1.8 : cast[g].gait * 2) + g) * 0.012)
    c.drawImage(
      img,
      (frame % 4) * size,
      Math.floor(frame / 4) * size,
      size,
      size,
      shift - width / 2,
      -h * (dead ? 0.53 : 0.92),
      width,
      h,
    )
    c.restore()
  }
  draw(s: Run, dt: number, playing: boolean, motion: boolean) {
    const c = this.c,
      r = rooms[s.room]
    if (playing) {
      this.t += dt
      this.update(dt)
      if (this.destination) {
        this.destination.age += dt
        if (!this.path.length) {
          this.destination.opacity -= dt / 0.28
          if (!motion || this.destination.opacity <= 0) this.destination = undefined
        }
      }
    }
    if (!this.backgroundReady) this.base()
    const t = motion ? this.t : 0
    c.setTransform(1.5, 0, 0, 1.5, 0, 0)
    c.drawImage(this.backdrop, 0, 0, 1100, 600)
    drawRain(c, this.windows, t, motion)
    if (motion) drawDust(c, this.dust, t)
    if (this.destination) {
      const { point, age, opacity } = this.destination
      drawDestination(c, point.x, point.y, motion ? age : 0, opacity)
    }
    const drawables: { y: number; paint: () => void }[] = []
    if (motion) {
      for (const rat of this.rats) {
        if (playing) rat.update(dt)
        drawables.push({ y: rat.y, paint: () => rat.draw(c, t) })
      }
    }
    r.items.forEach((p, i) => {
      if (p.sound === 'stove' || p.sound === 'fire') {
        const flicker = Math.sin(t * 9) + 0.5 * Math.sin(t * 17)
        this.glow(p.x, p.y - 50, 153 + 13 * flicker, '#ff811446')
      }
      drawables.push({
        y: p.y,
        paint: () => {
          const img = art(p.path)
          if (!img.naturalWidth) return
          if (!img.complete) return
          if (!this.shadows.has(p)) this.shadows.set(p, ground(p, img))
          const { surface, lift } = this.shadows.get(p)!
          if (!this.litProps.has(p)) this.litProps.set(p, lightProp(img, p, lift, this.lighting))
          const lit = this.litProps.get(p)!
          const w = lit.width / p.frames
          c.drawImage(surface, p.x - p.w / 2 - 50, p.y - p.h)
          c.save()
          if (this.hover === i && i < 4) {
            c.shadowColor = '#ffe599'
            c.shadowBlur = 14
          }
          c.drawImage(
            lit,
            (Math.floor(t * 6) % p.frames) * w,
            0,
            w,
            lit.height,
            p.x - p.w / 2,
            p.y - p.h + lift,
            p.w,
            p.h,
          )
          c.restore()
          if (motion && p.path.endsWith('/champagne-tower.png')) drawChampagne(c, p, lift, t)
          if (p.sound === 'music') {
            c.fillStyle = '#fff0a2'
            c.font = '24px Georgia'
            c.fillText('♫', p.x + 33 + Math.sin(t * 3) * 12, p.y - 132 - ((t * 26) % 91))
          }
        },
      })
    })
    this.guests.forEach(({ id, actor: a }, i) => {
      const npc = this.markers[i + 4]
      npc.x = a.x
      npc.y = a.y
      npc.top = a.y - 151
      drawables.push({ y: a.y, paint: () => this.person(id, a) })
    })
    const butler = this.markers.find((m) => m.kind === 'butler')
    if (butler) drawables.push({
      y: butler.y,
      paint: () => {
        const sprite = art(butlerArt)
        if (!sprite.naturalWidth) return
        this.shadow(butler.x, butler.y, 58)
        const h = butlerHeight + Math.sin(t * 1.6) * 0.7
        c.drawImage(sprite, butler.x - butler.w / 2, butler.y - h, butler.w, h)
      },
    })
    const body = this.markers.find((m) => m.kind === 'body')
    if (body) drawables.push({ y: body.y, paint: () => this.person(body.id, actor(body.x, body.y), true) })
    drawables.push({ y: this.hero.y, paint: () => this.person(-1, this.hero) })
    drawables.sort((a, b) => a.y - b.y).forEach((d) => d.paint())
    const walking = playing && this.hero.walking
    const footfall = walking && this.hero.steps >= this.nextFootfall
    if (!walking) this.nextFootfall = this.hero.steps
    else if (footfall) this.nextFootfall += stride / 2
    this.sound.tick(s.room, this.hero, footfall, dt)
  }
}
