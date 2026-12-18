const atrium = [91, 223, 355, 486, 617, 749, 881, 1013]

// Measured in stage pixels from the painted windows. Inset each pane to
// keep both moving rain and stationary beads off the leadwork and drapes.
type WindowGlass = { center: number; panes: Path2D }
export function roomWindows(id: string): WindowGlass[] {
  function windows(centers: number[], spacing: number, rows: number[], widths: number[], columns = 4) {
    return centers.map((center) => {
      const panes = new Path2D()
      widths.forEach((halfWidth, row) => {
        for (let i = -columns / 2; i < columns / 2; i++) {
          const left = Math.max(-halfWidth, i * spacing + 2)
          const right = Math.min(halfWidth, (i + 1) * spacing - 2)
          if (right > left)
            panes.rect(center + left, rows[row] + 2, right - left, rows[row + 1] - rows[row] - 4)
        }
      })
      return { center, panes }
    })
  }
  switch (id) {
    case 'gallery':
    case 'cellar':
      return []
    case 'conservatory':
      return windows(atrium, 29, [28, 70, 123, 180], [31, 55, 55])
    case 'kitchen':
      return windows([348, 755], 23, [7, 42, 76, 109, 146], [61, 61, 61, 61], 6)
    case 'ballroom':
    case 'library':
      return windows([347, 755], 24, [42, 50, 81, 112, 143, 174], [23, 26, 32, 42, 44])
    default:
      return windows([342, 755], 29, [20, 54, 89, 125, 161, 197], [27, 33, 45, 51, 49])
  }
}

// Sample once so the pattern stays stable when the game pauses or resizes.
const showers = atrium.map(() =>
  Array.from({ length: 54 }, () => {
    const depth = Math.random()
    return {
      x: Math.random() * 120,
      phase: Math.random(),
      speed: 155 + 245 * depth,
      slant: 0.13 + Math.random() * 0.13,
      length: 4 + 8 * depth + Math.random() * 3,
      opacity: 0.1 + 0.24 * depth,
    }
  }),
)

// Cache the wet glass with the frame. Each bead catches the sky at its lower edge.
export function drawGlass(c: CanvasRenderingContext2D, { center, panes }: WindowGlass) {
  c.save()
  c.clip(panes)
  c.translate(center - 55, 0)
  for (let i = 0; i < 120; i++) {
    const x = 2 + Math.random() * 106
    const y = 2 + Math.random() * 194
    const r = 0.4 + Math.random() ** 3 * 0.85
    c.fillStyle = '#091a3270'
    c.beginPath()
    c.ellipse(x, y, r, r * 1.35, 0, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#d2f5ff91'
    c.beginPath()
    c.arc(x, y + r * 0.8, r * 0.72, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

export function drawRain(c: CanvasRenderingContext2D, windows: WindowGlass[], t: number, motion: boolean) {
  if (!windows.length || !motion) return

  const wind = 0.04 * Math.sin(t * 1.3) + 0.025 * Math.sin(t * 2.1)
  windows.forEach(({ center, panes }, i) => {
    c.save()
    c.clip(panes)
    c.fillStyle = '#d4eeff'
    for (const drop of showers[i]) {
      // Wrap outside the window and shift each new drop to a different column.
      const fall = drop.phase + (t * drop.speed) / 216
      const y = (fall % 1) * 216
      const slope = drop.slant + wind
      const x = center - 60 + ((drop.x + Math.floor(fall) * 73 + 60 - slope * y) % 120)
      c.globalAlpha = drop.opacity
      c.beginPath()
      c.moveTo(x + slope * drop.length, y - drop.length)
      c.lineTo(x - 0.65, y)
      c.lineTo(x + 0.65, y)
      c.fill()
    }
    c.restore()
  })
}
