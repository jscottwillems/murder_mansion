// Coordinates in the Rookwood painting. Each drop has a petal tip (x, y),
// radius, interval, initial offset and optional distance to the leaf below.
const blooms = [
  {
    pivot: [124, 847],
    bend: 0.036,
    outline:
      'M65 718 L89 710 L89 671 L146 664 L161 660 L209 679 L245 702 L246 746 L261 767 L231 789 L218 790 L230 820 L196 823 L162 790 L112 767 Z',
    drops: [
      [202, 818, 3.6, 4.8, 1.3, 34],
      [229, 784, 2.6, 6.4, 3.4, 53],
    ],
  },
  {
    pivot: [356, 997],
    bend: 0.024,
    outline:
      'M215 864 L225 833 L250 836 L275 799 L300 814 L351 804 L373 835 L395 841 L417 893 L396 923 L408 955 L248 956 Z',
    drops: [[368, 929, 3.3, 5.6, 2.5]],
  },
  {
    pivot: [1541, 861],
    bend: 0.032,
    outline:
      'M1464 800 L1478 790 L1467 782 L1478 777 L1477 765 L1493 754 L1524 746 L1528 759 L1546 755 L1540 782 L1557 775 L1551 798 L1522 809 L1476 821 Z',
    drops: [[1477, 818, 2.6, 3.9, 2.2, 37]],
  },
  {
    pivot: [1661, 909],
    bend: 0.029,
    outline: 'M1580 840 L1589 822 L1587 790 L1640 768 L1685 773 V851 L1642 857 L1605 875 L1608 852 Z',
    drops: [
      [1606, 874, 3.3, 4.4, 0.5],
      [1594, 851, 2.5, 6.1, 3.7, 52],
    ],
  },
] as const

// Feather the few pixels of foliage around each flower to keep the join
// with the stationary stems soft throughout the swing.
function cutBloom(scene: HTMLImageElement, outline: string, x: number, y: number) {
  const layer = document.createElement('canvas')
  layer.width = 340
  layer.height = 260
  const c = layer.getContext('2d')!
  c.translate(170 - x, 230 - y)
  const path = new Path2D(outline)
  c.save()
  c.shadowColor = 'black'
  c.shadowBlur = 9
  c.lineWidth = 9
  c.lineJoin = 'round'
  c.stroke(path)
  c.fill(path)
  c.restore()
  c.globalCompositeOperation = 'source-in'
  c.drawImage(scene, 0, 0)
  return layer
}

function sway(t: number, phase: number) {
  return 0.76 * Math.sin(t * 1.17 - phase) + 0.24 * Math.sin(t * 2.8 + phase * 2) - 0.16
}

function droplet(c: CanvasRenderingContext2D, radius: number, age: number, leaf = Infinity) {
  // A growing bead hangs from a narrowing neck. It rounds off on release.
  const growth = Math.min(1, (age + 2) / 2)
  const r = radius * Math.sqrt(growth)
  const pull = growth ** 7
  const fall = Math.max(0, age)
  const impact = Math.sqrt((leaf - radius * 1.7) / 920)
  if (fall >= impact) {
    const t = fall - impact
    if (t > 0.17) return
    c.translate(-65 * impact * impact, leaf)
    c.fillStyle = '#d4f3ff'
    c.globalAlpha = 0.8 * (1 - t / 0.17)
    for (const speed of [-78, 46]) {
      c.beginPath()
      c.arc(speed * t, 750 * t * t - (120 + speed * 0.3) * t, r * 0.35, 0, Math.PI * 2)
      c.fill()
    }
    return
  }
  c.translate(-65 * fall * fall, r * (0.35 + 1.35 * pull) + 920 * fall * fall)
  c.scale(r, r * (1 + fall * 2.5))
  const neck = pull * Math.max(0, 1 - 16 * fall)
  // Light refracted through the bead pools along its lower edge.
  const glint = c.createLinearGradient(0, -1, 0, 1)
  glint.addColorStop(0, '#fff0ce9c')
  glint.addColorStop(0.3, '#170e1880')
  glint.addColorStop(0.58, '#263e5080')
  glint.addColorStop(0.88, '#dcfbffed')
  glint.addColorStop(1, '#94b7caad')
  c.fillStyle = glint
  c.beginPath()
  c.moveTo(0, -1 - 1.1 * neck)
  c.bezierCurveTo(0.6 * (1 - neck), -1, 1, -0.5, 1, 0)
  c.arc(0, 0, 1, 0, Math.PI)
  c.bezierCurveTo(-1, -0.5, -0.6 * (1 - neck), -1, 0, -1 - 1.1 * neck)
  c.fill()
  c.strokeStyle = '#caf5ff87'
  c.lineWidth = 0.17
  c.stroke()
  c.fillStyle = '#fff9db'
  c.beginPath()
  c.ellipse(0.35, -0.36, 0.25, 0.36, -0.6, 0, Math.PI * 2)
  c.fill()
}

export function titleRoses(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!
  c.translate(0, -640)
  const scene = new Image()
  let time = 0
  let flowers: HTMLCanvasElement[] = []
  scene.onload = () => {
    flowers = blooms.map(({ pivot: [x, y], outline }) => cutBloom(scene, outline, x, y))
  }
  scene.src = './assets/rookwood.webp'
  return (dt: number) => {
    time += dt
    c.clearRect(0, 640, 460, 301)
    c.clearRect(1430, 640, 242, 301)
    flowers.forEach((flower, i) => {
      const {
        pivot: [x, y],
        bend,
        drops,
      } = blooms[i]
      const angle = (t: number) => bend * sway(t, i * 0.57)
      c.save()
      c.translate(x, y)
      c.rotate(angle(time))
      c.drawImage(flower, -170, -230)
      c.restore()

      for (const [px, py, radius, period, offset, leaf] of drops) {
        const age = ((time + offset) % period) - 2
        if (age > 0.4 || age <= -2) continue
        // Freeze the launch point at detachment so falling water no longer
        // follows the petal. Gravity stays vertical as the stem bends.
        const tilt = angle(time - Math.max(0, age))
        c.save()
        c.translate(x, y)
        c.rotate(tilt)
        c.translate(px - x, py - y)
        c.rotate(-tilt)
        droplet(c, radius, age, leaf)
        c.restore()
      }
    })
  }
}
