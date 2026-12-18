import { rooms, distance, type Point, type ObjectArt } from './house.ts'
import { cast, present, evidence, guestName, type Run } from './case.ts'
import { open, route } from './path.ts'
import { cellSize, drawWalk } from './walk.ts'
import { guestPose } from './guestPose.ts'
import { drawGlass, drawRain, roomWindows } from './rain.ts'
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
export function sceneArt(s: Run, i: number) {
  const room = rooms[i]
  const list = [
    sheet(-1),
    sheet(present(s, i)),
    ...room.items.map((p) => p.path),
    'lighting/' + room.id + '-ceiling-' + room.light + '.png',
    'floors/' + room.id + '.png',
    'decor/sprites/suite/aubusson-rug.png',
    'walls/' + room.id + '.png',
  ]
  if (s.scene === i) list.push(sheet(s.victim))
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
  kind: 'body' | 'search' | 'ask'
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
export function targets(s: Run, npc: Point): Target[] {
  const r = s.room,
    g = present(s, r)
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
  list.push({
    ...npc,
    id: g,
    kind: 'ask',
    name: guestName(g),
    w: 90,
    top: npc.y - 151,
    done: s.asked.includes(g),
    hot: s.mode !== 0 && s.body && s.witnesses.some((v, i) => v === g && !evidence(s)[i + 1]),
  })
  if (s.scene === r)
    list.push({
      x: 473,
      y: 433,
      top: 364,
      w: 172,
      id: s.victim,
      kind: 'body',
      name: guestName(s.victim),
      done: s.body,
      hot: true,
    })
  return list
}

function direction(dx: number, dy: number) {
  // Diagonal steps can differ by a rounding error as we cross the room.
  return Math.abs(dx) > Math.abs(dy) + 0.001 ? (dx > 0 ? 1 : 3) : dy > 0 ? 0 : 2
}
const heroSize = (y: number) => 176 + (y - 430) * 0.09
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
  private backgroundReady = false
  private shadows = new Map<ObjectArt, ReturnType<typeof ground>>()
  private hero = actor(591, 551)
  private guest = actor(745, 422)
  private pause = 1
  private waypoint = 0
  private path: Point[] = []
  private pending?: Target
  private pose = 0
  private t = 0
  private sound: Sound
  private select: (target: Target) => void
  private room = -1
  private windows: ReturnType<typeof roomWindows> = []
  private rats: ReturnType<typeof cellarRats> = []
  private id = -1
  keys = new Set<string>()
  hover = -1
  markers: Target[] = []
  constructor(canvas: HTMLCanvasElement, sound: Sound, select: (target: Target) => void) {
    this.c = canvas.getContext('2d')!
    this.backdrop.width = canvas.width
    this.backdrop.height = canvas.height
    this.sound = sound
    this.select = select
  }
  cancel() {
    this.keys.clear()
    this.pending = undefined
    this.path = []
    this.pose = 0
    this.hero.walking = false
  }
  sync(s: Run) {
    if (this.room !== s.room) {
      this.hero = actor(591, 547)
      this.room = s.room
      this.windows = roomWindows(rooms[s.room].id)
      this.rats = rooms[s.room].id === 'cellar' ? cellarRats() : []
      this.backgroundReady = false
      this.cancel()
      this.hover = -1
    }
    if (this.id !== present(s, s.room)) {
      this.id = present(s, s.room)
      this.guest = actor(745, 422)
      this.waypoint = 0
      this.pause = 1.5
    }
    this.markers = targets(s, this.guest)
  }
  go(p: Point, item?: Target) {
    if (this.pose) return
    this.pending = item
    let destination = p
    if (item) {
      const offset =
        item.kind === 'body' ? 107 : item.kind === 'ask' ? -83 : item.x < 350 ? 87 : item.x > 820 ? -85 : 0
      destination = { x: item.x + offset, y: item.y + (item.kind === 'ask' ? 18 : 55) }
    }
    this.path = route(this.room, this.hero, destination)
  }
  hit(p: Point) {
    return hitTarget(this.markers, p)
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
    const a = this.hero,
      b = this.guest,
      g = this.id
    a.walking = b.walking = false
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
      if (p.kind === 'ask' || p.done) {
        this.pending = undefined
        this.select(p)
      } else {
        this.sound.cue(p.kind === 'body' ? 'cloth' : rooms[this.room].items[p.id % 4].sound)
        this.pose = 0.94
      }
    }
    if (this.pending?.kind === 'ask' || this.hover === 4) {
      b.face = direction(a.x - b.x, a.y - b.y)
      return
    }
    const sequence = routines[g]
    const [dx, dy, face, hold] = sequence[this.waypoint]
    if (this.pause > 0) this.pause -= dt
    else if (this.move(b, { x: 745 + dx, y: 422 + dy }, 70 * cast[g].gait * dt)) {
      b.face = face
      this.pause = hold
      this.waypoint = (this.waypoint + 1) % sequence.length
    }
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
    this.backgroundReady = !!(ready && rug.complete && rug.naturalWidth)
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
    // The prone cells span the same 270px as the standing figures.
    const h = g === -1 ? heroSize(a.y) : 165 + (a.y - 430) * 0.09
    this.shadow(a.x, a.y, dead ? 116 : 56)
    c.save()
    c.translate(a.x, a.y)
    if (g === -1 && a.walking && !this.pose) {
      drawWalk(c, img, a.face, a.steps, h)
      c.restore()
      return
    }
    let frame = a.face, width = h, shift = 0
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
    }
    if (!this.backgroundReady) this.base()
    const t = motion ? this.t : 0
    c.setTransform(1.5, 0, 0, 1.5, 0, 0)
    c.drawImage(this.backdrop, 0, 0, 1100, 600)
    drawRain(c, this.windows, t, motion)
    for (const { center } of this.windows) this.glow(center, 166, 185, '#73ceff1c')
    for (const x of [110, 550, 990]) this.glow(x, 302, 324, '#ffb95138')
    const drawables: { y: number; paint: () => void }[] = []
    if (motion) {
      for (const rat of this.rats) {
        if (playing) rat.update(dt)
        drawables.push({ y: rat.y, paint: () => rat.draw(c, t) })
      }
    }
    r.items.forEach((p, i) => {
      drawables.push({
        y: p.y,
        paint: () => {
          const img = art(p.path)
          if (!img.naturalWidth) return
          const w = img.naturalWidth / p.frames
          if (!img.complete) return
          if (!this.shadows.has(p)) this.shadows.set(p, ground(p, img))
          const { surface, lift } = this.shadows.get(p)!
          c.drawImage(surface, p.x - p.w / 2 - 50, p.y - p.h)
          c.save()
          if (this.hover === i && i < 4) {
            c.shadowColor = '#ffe599'
            c.shadowBlur = 14
          }
          c.drawImage(
            img,
            (Math.floor(t * 6) % p.frames) * w,
            0,
            w,
            img.height,
            p.x - p.w / 2,
            p.y - p.h + lift,
            p.w,
            p.h,
          )
          c.restore()
          if (['stove', 'fire'].includes(p.sound))
            this.glow(p.x, p.y - 32, 179 + 13 * Math.sin(t * 9), '#ff7d144f')
          if (p.sound === 'fountain') this.glow(p.x, p.y - 91, 116, '#82fff631')
          if (p.sound === 'music') {
            c.fillStyle = '#fff0a2'
            c.font = '24px Georgia'
            c.fillText('♫', p.x + 33 + Math.sin(t * 3) * 12, p.y - 132 - ((t * 26) % 91))
          }
        },
      })
    })
    const npc = this.markers[4]
    npc.x = this.guest.x
    npc.y = this.guest.y
    npc.top = npc.y - 151
    if (s.scene === s.room)
      drawables.push({ y: 433, paint: () => this.person(s.victim, actor(473, 433), true) })
    drawables.push(
      { y: this.guest.y, paint: () => this.person(this.id, this.guest) },
      { y: this.hero.y, paint: () => this.person(-1, this.hero) },
    )
    drawables.sort((a, b) => a.y - b.y).forEach((d) => d.paint())
    for (const x of [91, 1009]) {
      const img = art('lighting/' + r.id + '-ceiling-' + r.light + '.png')
      if (img.naturalWidth) {
        const w = (img.width / img.height) * 109
        c.drawImage(img, x - w / 2, -9, w, 109)
      }
      this.glow(x, 76, 144 + Math.sin(t * 3) * 6, '#ffc85b89')
    }
    const shade = c.createRadialGradient(550, 310, 209, 550, 310, 627)
    shade.addColorStop(0, '#07061400')
    shade.addColorStop(1, '#010811a0')
    c.fillStyle = shade
    c.fillRect(0, 0, 1100, 600)
    if (this.path.length) {
      const p = this.path.at(-1)!
      c.strokeStyle = '#f6d99f'
      c.beginPath()
      c.ellipse(p.x, p.y, 15, 6, 0, 0, 7)
      c.stroke()
    }
    if (playing)
      for (let i = 0; i < 48; i++) {
        c.fillStyle = 'rgba(255,227,151,' + (0.22 + 0.19 * Math.sin(i + t)) + ')'
        c.fillRect((i * 229 + Math.cos(i + t * 0.6) * 16) % 1100, 600 - ((i * 167 + t * 9) % 600), 2, 2)
      }
    this.sound.tick(s.room, this.hero, playing && this.hero.walking, dt)
  }
}
