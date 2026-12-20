// Trace the loose panels below the sleeves in the original Rookwood painting.
const skirt = `M1309 665 L1409 665
  Q1412 677 1412 691 L1418 802.5 L1405 806.5 L1403 805 L1402 807
  Q1379 805 1363 811 L1356 806 L1355 811 Q1337 802 1305 797.5
  Q1299 797 1296 804.5 Q1279 805 1264 789 L1267.5 780.5
  Q1261 771 1246 762.5 L1240 767 L1241 771 L1239 771 L1233 762
  Q1244 740 1274 720 L1291 707 Q1300 688 1309 665Z`

export function titleCoat(canvas: HTMLCanvasElement) {
  const left = 1200,
    top = 665,
    width = 230,
    height = 156
  const scene = new Image()
  const layer = (element = document.createElement('canvas')) => {
    element.width = width
    element.height = height
    return element.getContext('2d')!
  }
  const frame = layer(canvas)
  const fabric = layer()
  const street = layer()
  const folds = layer()
  let ready = false
  let time = 0
  scene.onload = () => {
    canvas.style.left = (100 * left) / scene.width + '%'
    canvas.style.top = (100 * top) / scene.height + '%'
    canvas.style.width = (100 * width) / scene.width + '%'
    canvas.style.height = (100 * height) / scene.height + '%'

    const outline = new Path2D(skirt)
    fabric.translate(-left, -top)
    fabric.clip(outline)
    fabric.drawImage(scene, 0, 0)

    // Continue the reflections and trousers just behind the moving edge.
    folds.save()
    folds.translate(-left, -top)
    folds.drawImage(scene, 0, 0)
    folds.drawImage(scene, 1222, 779, 46, 39, 1222, 748, 46, 39)
    folds.drawImage(scene, 1260, 807, 58, 40, 1260, 773, 58, 40)
    folds.drawImage(scene, 1420, 666, 22, 144, 1404, 666, 22, 144)
    folds.translate(0, 2 * 813)
    folds.scale(1, -1)
    folds.drawImage(scene, 1318, 813, 86, 24, 1318, 813, 86, 24)
    folds.restore()

    street.translate(-left, -top)
    // Feather the join into the rain-slick drive.
    street.lineWidth = 4
    street.lineJoin = 'round'
    street.shadowColor = 'black'
    street.shadowBlur = 5
    street.stroke(outline)
    street.fill(outline)
    street.shadowBlur = 0
    street.shadowColor = 'transparent'
    street.globalCompositeOperation = 'source-in'
    street.drawImage(folds.canvas, left, top)
    ready = true
  }
  scene.src = './assets/rookwood.webp'

  return (dt: number) => {
    if (!ready) return
    time += dt
    const gust = (delay: number) =>
      0.12 + 0.09 * Math.sin(1.17 * (time - delay)) + 0.03 * Math.sin(1.91 * (time - delay))

    // Project the swinging hem about the hip. Ripples travel out to the free
    // corner, where the same angle lifts much more cloth than at the back.
    folds.clearRect(0, 0, width, height)
    for (let x = 0; x < width; x++) {
      const reach = Math.max(0, 1345 - left - x)
      const angle = gust(reach / 220)
      const ripple = Math.sin(2.7 * time + x / 15) * (1.5 + reach * 0.035)
      const lift = reach * Math.sin(angle) + 130 * (1 - Math.cos(angle)) + ripple
      folds.drawImage(fabric.canvas, x, 0, 1, height, x, 0, 1, height - lift)
    }

    // The weight at the hem trails the upper folds. Keep the sleeve seam
    // fixed and let the sheltered side move only a fraction as far.
    frame.clearRect(0, 0, width, height)
    frame.drawImage(street.canvas, 0, 0)
    for (let y = 0; y < height; y++) {
      const drop = y / height
      const sway = y * Math.sin(gust(drop * 0.65)) * (0.8 + 0.6 * drop)
      frame.drawImage(folds.canvas, 0, y, width, 1, -sway, y, width + sway * 0.8, 1)
    }
  }
}
