// Generate the web distribution from original art, leaving all sources intact.
// Keep 4-column character and animation sheets on exact pixel boundaries.
import sharp from 'sharp'
import { mkdirSync, existsSync, statSync, copyFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { rooms } from './house.ts'
import { cast } from './case.ts'
import { sheet, sceneArt } from './stage.ts'
import { files } from './audio.ts'
import { cellSize } from './walk.ts'
import { packGuest, proneSource } from './packGuest.mjs'

// Original last-row cells vary in scale and sometimes include the previous
// row's coat. Frame each bust by its face, keeping the shoulders below the rim.
// [top, square size, horizontal centre for each of the four expressions]
const portraits = {
  accountant: [23, 204, 161, 150, 143, 122],
  antiquarian: [0, 286, 162, 151, 139, 124],
  chauffeur: [49, 229, 163, 152, 142, 128],
  columnist: [36, 247, 150, 139, 128, 111],
  correspondent: [19, 220, 148, 135, 126, 126],
  curator: [27, 223, 158, 147, 136, 123],
  debutante: [0, 202, 158, 147, 124, 126],
  magician: [53, 234, 156, 149, 138, 134],
  surgeon: [42, 232, 162, 132, 152, 161],
  vocalist: [27, 231, 155, 139, 124, 114],
}

const dest = 'output/runtime/assets/'
const images = new Set(['rookwood.png', 'velvet.png', 'evidence.png'])
for (const r of rooms.keys()) {
  for (const name of sceneArt({ room: r, order: cast.map((_, i) => i), elapsed: 0, scene: r, victim: 9 }, r))
    images.add(name)
}

const stamp = statSync('game/pack.mjs').mtimeMs
const guestStamp = statSync('game/packGuest.mjs').mtimeMs
function needs(src, out, extraStamp = 0) {
  mkdirSync(dirname(out), { recursive: true })
  return !existsSync(out) || statSync(out).mtimeMs < Math.max(stamp, statSync(src).mtimeMs, extraStamp)
}
async function writePortraits(src, id) {
  const strip = dest + 'portraits/' + id + '.webp'
  if (!needs(src, strip)) return
  const [top, size, ...centres] = portraits[id]
  const side = 208
  const frames = await Promise.all(
    centres.map(async (x, i) => {
      const left = i * cellSize + x - Math.floor(size / 2)
      const input = await sharp(src)
        .extract({ left, top: 5 * cellSize + top, width: size, height: size })
        .resize(side)
        .png()
        .toBuffer()
      return { input, left: i * side, top: 0 }
    }),
  )
  await sharp({ create: { width: side * frames.length, height: side, channels: 4, background: '#0000' } })
    .composite(frames)
    .webp({ quality: 94 })
    .toFile(strip)
}
async function write(name) {
  const hero = !name.includes('/')
  const src = hero ? 'game/' + name : 'public/assets/' + name
  const out = dest + name.replace('.png', '.webp')
  if (name === 'characters/butler.png') {
    // The standing figure and portrait share a sheet, with the shoulder extending below the towel.
    const portrait = dest + 'portraits/butler.webp'
    if (needs(src, portrait))
      await sharp(src).extract({ left: 558, top: 160, width: 690, height: 690 })
        .resize(208).webp({ quality: 94 }).toFile(portrait)
    if (needs(src, out))
      await sharp(src).extract({ left: 0, top: 0, width: 525, height: 1254 })
        .composite([{ input: Buffer.from('<svg width="525" height="1254"><path d="M410 760H525V1254H410Z"/></svg>'), blend: 'dest-out' }])
        .webp({ quality: 93 }).toFile(out)
    return
  }
  const guest = cast.find((_, g) => name === sheet(g))
  if (guest) await writePortraits(src, guest.id)
  const prone = guest && proneSource(guest.id)
  const modified = guest ? Math.max(guestStamp, prone ? statSync(prone).mtimeMs : 0) : 0
  if (!needs(src, out, modified)) return
  const encoder = sharp(src)
  if (guest) {
    await packGuest(encoder, guest.id)
  } else if (name === 'evidence.png') {
    // Three exhibits across, two variants down. Keep every cell square.
    encoder.resize(960, 640)
  } else if (name === sheet(-1)) {
    encoder.resize(960, 960, { fit: 'fill' })
  } else if (name.startsWith('walls/')) {
    // Match the full canvas width so the carved details survive packing.
    encoder.resize(1650, 324, { fit: 'fill' })
  } else if (!hero) {
    encoder.resize({
      width: name.includes('animated') ? 1440 : 840,
      height: 630,
      fit: 'inside',
      withoutEnlargement: true,
    })
  }
  await encoder.webp({ quality: hero ? 91 : 89, alphaQuality: 96, effort: 4 }).toFile(out)
}
for (const file of new Set(Object.values(files))) {
  const src = 'public/assets/audio/' + file,
    out = dest + 'audio/' + file
  if (needs(src, out)) copyFileSync(src, out)
}
const queue = [...images]
async function worker() {
  while (queue.length) await write(queue.pop())
}
await Promise.all([worker(), worker(), worker()])
console.log('Prepared', images.size, 'images for Rookwood Hall')
