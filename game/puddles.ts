// Follow the curb and the silhouettes in the title painting. The coat's
// moving hem is drawn over this layer, as are the foreground roses.
const drive = `M626 829 L766 793 L860 768 L936 748 L936 736
  Q1031 710 1084 680 Q1102 663 1050 646 L1188 641 L1188 622
  L1293 622 L1307 666 L1288 705 Q1248 731 1231 763
  L1263 789 L1292 807 L1315 804 L1313 862 L1299 873 L1305 885
  L1347 888 L1355 818 L1364 817 L1367 885 L1395 886 L1400 806
  L1420 802 L1410 650 L1430 630 L1496 636 L1499 744
  L1473 763 L1460 804 L1456 829 L1428 842 L1400 889 L1365 941
  H934 L899 917 L849 917 L810 931 L773 896 L717 892 L678 863 L628 857 Z`

export function titlePuddles(canvas: HTMLCanvasElement) {
  const left = 600,
    top = 610,
    cell = 8
  const c = canvas.getContext('2d')!
  const water = new Path2D(drive)
  c.translate(-left, -top)
  c.clip(water)
  c.lineCap = 'round'

  // Sample the reflected light once, averaging the broken highlights on the road.
  const scene = new Image()
  const spots: { x: number; y: number; tint: string }[] = []
  const drops: ReturnType<typeof impact>[] = []
  scene.onload = () => {
    const sample = document.createElement('canvas')
    sample.width = Math.ceil(canvas.width / cell)
    sample.height = Math.ceil(canvas.height / cell)
    const light = sample.getContext('2d')!
    light.imageSmoothingQuality = 'high'
    light.drawImage(scene, left, top, canvas.width, canvas.height, 0, 0, sample.width, sample.height)
    const colors = light.getImageData(0, 0, sample.width, sample.height).data
    for (let i = 0; i < sample.width * sample.height; i++) {
      const x = (i % sample.width) * cell
      const y = Math.floor(i / sample.width) * cell
      if (!c.isPointInPath(water, x + cell / 2, y + cell / 2)) continue
      const warm = colors[4 * i] - colors[4 * i + 2] > 36
      spots.push({ x: x + left, y: y + top, tint: warm ? '#ffe3a5' : '#d0f1ff' })
    }
    if (!spots.length) return
    for (let i = 0; i < 60; i++) drops.push(impact(true))
  }
  scene.src = './assets/rookwood.webp'

  function impact(initial = false) {
    const spot = spots[Math.floor(Math.random() * spots.length)]
    const depth = (spot.y - top) / canvas.height
    const life = 0.46 + Math.random() * 0.38
    return {
      x: spot.x + Math.random() * cell,
      y: spot.y + Math.random() * cell,
      size: (0.44 + depth * 0.8) * (0.6 + Math.random() * 0.62),
      squash: 0.09 + depth * 0.14,
      tint: spot.tint,
      life,
      age: initial ? Math.random() * life : -0.055,
    }
  }

  return (dt: number) => {
    c.clearRect(left, top, canvas.width, canvas.height)
    for (let i = 0; i < drops.length; i++) {
      drops[i].age += dt
      if (drops[i].age >= drops[i].life) drops[i] = impact()
      const { x, y, size, squash, tint, age, life } = drops[i]
      // The last stretch of the drop follows the wind in the rain layer.
      if (age < 0) {
        const h = -age * 420 * size
        c.globalAlpha = 0.46 * (1 + age / 0.055)
        c.strokeStyle = tint
        c.lineWidth = size
        c.beginPath()
        c.moveTo(x + h * 0.32, y - h)
        c.lineTo(x + (h + 8 * size) * 0.32, y - h - 8 * size)
        c.stroke()
        continue
      }
      const progress = age / life
      const radius = size * (1 + 24 * progress ** 0.76)
      const fade = (1 - progress) ** 1.5

      // A dark trough follows the bright lip of each foreshortened wave.
      c.globalAlpha = fade * 0.76
      c.beginPath()
      c.ellipse(x, y, radius, radius * squash, 0, 0, Math.PI * 2)
      c.lineWidth = 1.65 * size
      c.strokeStyle = '#09161d'
      c.stroke()
      c.beginPath()
      c.ellipse(x, y - size, radius, radius * squash, 0, 0.28, 2.84 - progress)
      c.moveTo(x - radius, y - size)
      c.ellipse(x, y - size, radius, radius * squash, 0, Math.PI, 5.9 - progress)
      c.lineWidth = 1.05 * size
      c.strokeStyle = tint
      c.stroke()

      // Catch the short-lived spray before it falls back into the ring.
      if (age < 0.16) {
        const t = age / 0.16
        c.globalAlpha = 0.94 * (1 - t * t)
        c.fillStyle = tint
        for (const speed of [-8, -1, 5]) {
          if (speed === -1 && life < 0.64) continue
          const lift = (33 - Math.abs(speed) * 2) * t * (1 - t)
          c.beginPath()
          c.ellipse(x + speed * size * t, y - lift * size, size, 1.6 * size, speed * 0.07, 0, Math.PI * 2)
          c.fill()
        }
      }
    }
  }
}
