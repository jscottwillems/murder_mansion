import { distance, type Point } from './house.ts'

// The long rests are tucked behind solid parts of the cellar furnishings.
// Short stops out on the flagstones give each rat a moment to sniff.
type Stop = Point & { sniff?: number; hide?: boolean }
export function cellarRats() {
  return [
    new Rat(0.87, 2.3, [
      { x: 164, y: 262, hide: true },
      { x: 384, y: 341, sniff: 0.45 },
      { x: 695, y: 326 },
      { x: 928, y: 237, hide: true },
      { x: 766, y: 311, sniff: 0.25 },
      { x: 550, y: 251, hide: true },
      { x: 366, y: 297 },
    ]),
    new Rat(1, 1, [
      { x: 969, y: 461, hide: true },
      { x: 693, y: 519 },
      { x: 472, y: 503, sniff: 0.55 },
      { x: 196, y: 443, hide: true },
      { x: 347, y: 472 },
      { x: 670, y: 489, sniff: 0.35 },
    ]),
  ]
}

class Rat {
  x: number
  y: number
  private next = 1
  private wait: number
  private size: number
  private stops: Stop[]
  private facing = 1
  private travel = 0

  constructor(size: number, delay: number, stops: Stop[]) {
    this.size = size
    this.wait = delay
    this.stops = stops
    this.x = stops[0].x
    this.y = stops[0].y
  }

  update(dt: number) {
    if (this.wait > 0) {
      this.wait = Math.max(0, this.wait - dt)
      return
    }
    const stop = this.stops[this.next]
    const d = distance(this, stop)
    const step = Math.min(d, (285 * dt) / this.size)
    this.facing = Math.sign(stop.x - this.x)
    this.travel += step
    this.x += ((stop.x - this.x) * step) / d
    this.y += ((stop.y - this.y) * step) / d
    if (step === d) {
      this.wait = stop.hide ? 8 + Math.random() * 9 : stop.sniff ?? 0
      this.next = (this.next + 1) % this.stops.length
    }
  }

  draw(c: CanvasRenderingContext2D, t: number) {
    const stride = this.wait ? 0 : Math.sin(this.travel * 0.16)
    const flick = Math.sin(t * (this.wait ? 5 : 17))
    const nose = this.wait ? -6 + flick : -5
    c.save()
    c.translate(this.x, this.y)
    c.scale(this.facing * this.size, this.size)
    function oval(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
      c.fill()
    }
    oval(0, 0, 18, 3, '#06030999')
    // Taper the tail to a fine tip dragging along the floor.
    c.fillStyle = '#a97a68'
    c.beginPath()
    c.moveTo(-11, -7)
    c.bezierCurveTo(-21, 2, -31, -8 * flick, -42, -2 + 3 * flick)
    c.bezierCurveTo(-31, 2 - 8 * flick, -21, 4, -11, -4)
    c.fill()

    c.lineCap = 'round'
    for (const side of [-1, 1]) {
      for (const leg of [-1, 1]) {
        const x = leg * (8 - side * 4 * stride)
        const y = -1 - Math.max(0, side * leg * stride * 2)
        c.strokeStyle = side === 1 ? '#503c34' : '#281c19'
        c.lineWidth = 2.4
        c.beginPath()
        c.moveTo(leg * 7, -6)
        c.lineTo(x - 1, y)
        c.stroke()
        oval(x, y, leg < 0 ? 3 : 2, 0.9, side === 1 ? '#ae7763' : '#614338')
      }
    }
    c.translate(0, -Math.abs(stride))
    const fur = c.createLinearGradient(0, -15, 0, -2)
    fur.addColorStop(0, '#c0ad91')
    fur.addColorStop(0.45, this.size === 1 ? '#766052' : '#686569')
    fur.addColorStop(1, '#302425')
    c.fillStyle = fur
    c.strokeStyle = '#170f10'
    c.lineWidth = 1
    c.beginPath()
    c.moveTo(-13, -4)
    c.bezierCurveTo(-18, -14, -6, -18, 5, -12)
    c.quadraticCurveTo(11, -13, 18, nose)
    c.quadraticCurveTo(12, -1, 4, -3)
    c.quadraticCurveTo(-9, 0, -13, -4)
    c.fill()
    c.stroke()
    const haunch = c.createRadialGradient(-9, -9, 0, -8, -7, 6)
    haunch.addColorStop(0, '#e4c29855')
    haunch.addColorStop(1, '#25191b66')
    oval(-8, -7, 5.6, 5, haunch)
    c.lineWidth = 0.6
    c.strokeStyle = '#e0c19a99'
    c.beginPath()
    for (let i = 0; i < 8; i++) {
      const x = i * 2 - 12
      const y = -13 + (i % 3) + Math.abs(x + 6) * 0.24
      c.moveTo(x, y)
      c.lineTo(x - 1.8, y + 0.8)
    }
    c.moveTo(15, nose + 1)
    c.lineTo(21, nose - 1)
    c.moveTo(15, nose + 1)
    c.lineTo(20, nose + 3)
    c.stroke()
    oval(6, -12, 3.2, 3.6, '#483333')
    oval(6.5, -12.4, 2, 2.4, '#c18d7b')
    oval(12, -8, 1.5, 1.5, '#100b0e')
    oval(12.4, -8.5, 0.6, 0.6, '#ffecc5')
    oval(18, nose, 1.2, 1, '#ce907c')
    c.restore()
  }
}
