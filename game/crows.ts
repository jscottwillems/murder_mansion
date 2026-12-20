import crowSheet from './crows.png'

// Each pose is registered at the bill. Fold the wings on the upstroke,
// then coast on outstretched wings between runs of full beats.
const poses = [3, 4, 7, 5, 6, 8, 9, 3, 10, 11, 0, 1, 2]
const width = 144
const height = 168

// Offsets within a loose flock. A pass begins just beyond the right edge,
// crosses the moon, then disappears into the dark branches above the title.
const flock = [
  { lag: 0, height: 0, size: 1.04 },
  { lag: 65, height: -29, size: 0.83 },
  { lag: 112, height: 17, size: 0.94 },
  { lag: 195, height: -6, size: 0.76 },
]

export function titleCrows(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!
  c.imageSmoothingQuality = 'high'
  const sheet = new Image()
  sheet.src = crowSheet
  let time = -1
  let count = 3
  let speed = 146
  let altitude = 0
  return (dt: number) => {
    if (!sheet.naturalWidth) return
    time += dt
    if (time < 0) return
    c.clearRect(0, 0, canvas.width, canvas.height)
    const distance = time * speed
    const lead = canvas.width + 40 - distance
    if (lead + flock[count - 1].lag < 480) {
      time = -12 - Math.random() * 12
      count = 2 + Math.floor(Math.random() * 3)
      speed = 130 + Math.random() * 30
      altitude = Math.random() * 28 - 14
      return
    }
    for (let i = 0; i < count; i++) {
      const bird = flock[i]
      const x = lead + bird.lag + 11 * Math.sin(time + i)
      const beats = 4 + (i % 2)
      const cycle = (distance * (0.011 + i * 0.0006) + i * 1.4) % (beats + 1.45)
      const phase = cycle < beats ? cycle % 1 : 0
      const pose = poses[Math.floor(phase * poses.length)]
      const descent = Math.max(0, Math.min(1, (1320 - x) / 620))
      const y = 79 + altitude + bird.height + 131 * descent ** 2 * (3 - 2 * descent)
      c.save()
      c.globalAlpha = Math.min(1, Math.max(0, (x - 500) / 240))
      c.translate(x, y + 10 * Math.sin(time * 1.17 + i) - 1.7 * Math.sin(phase * 2 * Math.PI))
      c.rotate(-0.08 + 0.07 * Math.sin(time * 1.6 + i) - 1.2 * descent * (1 - descent))
      c.scale(bird.size * 0.45, bird.size * 0.45)
      c.drawImage(
        sheet,
        (pose % 4) * width,
        Math.floor(pose / 4) * height,
        width,
        height,
        -width / 2,
        -height / 2,
        width,
        height,
      )
      c.restore()
    }
  }
}
