import sharp from 'sharp'

const cell = 240

// V3 cuts off the antiquarian's, correspondent's and magician's shoes.
// The original sheets have complete, centered poses in row four. Allow
// more foreshortening for the head-first views so faces match idle scale.
// Values are the side of the original square including its transparent rim.
const proneSize = {
  accountant: 212,
  antiquarian: 224,
  chauffeur: 216,
  correspondent: 212,
  magician: 236,
}

export function proneSource(id) {
  if (proneSize[id]) return `public/assets/characters/${id}-atlas.png`
}

// Scale just the accountant's profile above the collar. The top 96 source
// pixels normally pack to 72. Keep the collar anchored as the head shrinks.
async function accountantProfiles(source) {
  const layers = []
  const blank = { create: { width: 72, height: 72, channels: 4, background: '#000' } }
  for (let row = 0; row < 4; row++) {
    for (const face of [1, 3]) {
      const left = face * cell + 84
      const top = row * cell
      const input = await source.clone()
        .extract({ left: face * 320 + 112, top: row * 320, width: 96, height: 96 })
        .resize(64, 67, { fit: 'fill' })
        .png()
        .toBuffer()
      layers.push(
        { input: blank, blend: 'dest-out', left, top },
        { input, left: left + 4, top: top + 5 },
      )
    }
  }
  return layers
}

export async function packGuest(encoder, id) {
  const profiles = id === 'accountant' ? await accountantProfiles(encoder) : []
  encoder.resize(4 * cell, 6 * cell, { fit: 'fill' })
  const size = proneSize[id]
  if (!size) return

  const original = sharp(proneSource(id))
  const side = (await original.metadata()).width / 4
  const input = await original
    .extract({ left: 0, top: 3 * side, width: side, height: side })
    .resize(size)
    .png()
    .toBuffer()

  // Clear frame 16 first so no part of the larger silhouette shows through.
  const blank = { create: { width: cell, height: cell, channels: 4, background: '#000' } }
  const inset = (cell - size) / 2
  encoder.composite([
    ...profiles,
    { input: blank, blend: 'dest-out', left: 0, top: 4 * cell },
    { input, left: inset, top: 4 * cell + inset },
  ])
}
