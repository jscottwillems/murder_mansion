import { test } from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { cast } from './case.ts'
import { sheet, Stage } from './stage.ts'
import { cellSize } from './walk.ts'
import { packGuest } from './packGuest.mjs'

test('Packed prone poses stay centered and taper at the toes', async () => {
  for (const [g, { id }] of cast.entries()) {
    const encoder = sharp('public/assets/' + sheet(g))
    await packGuest(encoder, id)
    const { data, info } = await encoder.raw().toBuffer({ resolveWithObject: true })
    const size = info.width / 4
    const columns = new Uint16Array(size)
    for (let y = 4 * size; y < 5 * size; y++) {
      for (let x = 0; x < size; x++) {
        if (data[(y * info.width + x) * 4 + 3] > 127) columns[x]++
      }
    }
    const left = columns.findIndex(Boolean)
    const right = columns.findLastIndex(Boolean)
    // The head-first poses are foreshortened compared to the side views.
    const headFirst = ['accountant', 'chauffeur', 'correspondent'].includes(id)
    const span = (right - left + 1) / size
    assert.ok(span >= 0.74 && span <= (headFirst ? 0.79 : 0.86), id + ' span ' + span)
    assert.ok(Math.abs(left + right + 1 - size) <= 4, id + ' center')
    // A clipped shoe leaves a vertical cut even with a transparent margin.
    assert.ok(columns[right] < size * 0.06, id + ' shoe edge ' + columns[right])
  }
})

// The top of each upright figure starts at y=24. Measure the widest
// continuous run above the shoulders to exclude raised hands and props.
function headWidth(alpha, frame, size = cellSize) {
  const stride = size * 4
  const start = Math.floor(frame / 4) * size * stride + (frame % 4) * size
  let widest = 0
  for (let y = 24 * size / cellSize; y < 78 * size / cellSize; y++) {
    let run = 0
    for (let x = 0; x < size; x++) {
      run = alpha[start + y * stride + x] > 127 ? run + 1 : 0
      widest = Math.max(widest, run)
    }
  }
  return widest
}

test('Packed accountant profiles match the front head width at rest and mid-stride', async () => {
  const g = cast.findIndex(({ id }) => id === 'accountant')
  const encoder = sharp('public/assets/' + sheet(g))
  await packGuest(encoder, 'accountant')
  const { data, info } = await encoder.extractChannel('alpha').raw().toBuffer({ resolveWithObject: true })
  const width = frame => headWidth(data, frame, info.width / 4)
  for (const front of [0, 4, 8, 12]) {
    for (const side of [front + 1, front + 3]) {
      assert.ok(Math.abs(width(side) - width(front)) <= 2, 'profile frame ' + side)
    }
  }
})

test('Guest head and hat widths stay consistent through turns from idle into a stride', async () => {
  globalThis.document = { createElement: () => ({}) }
  globalThis.Image = class { naturalWidth = 960 }
  let draw
  const ctx = {
    save() {}, restore() {}, translate() {}, rotate() {},
    drawImage(_, x, y, size, _height, left, top, width, height) {
      draw = { frame: (x + 4 * y) / size, left, top, width, height }
    },
  }
  const stage = new Stage({ getContext: () => ctx }, {}, () => {})
  stage.shadow = () => {}
  for (const [g, { id }] of cast.entries()) {
    const alpha = await sharp('public/assets/' + sheet(g)).extractChannel('alpha').raw().toBuffer()
    const actor = { x: 745, y: 422, steps: 0, walking: false, face: 0 }
    stage.person(g, actor, true)
    assert.equal(draw.frame, 16)
    const size = draw.width
    const swapped = ['chauffeur', 'correspondent', 'magician'].includes(id)
    for (const face of [0, 1, 2, 3]) {
      const idle = swapped && face % 2 ? 4 - face : face
      const expected = [idle, 4 + face, 8 + face, 12 + face, 8 + face]
      const widths = expected.map((frame, i) => {
        stage.person(g, { ...actor, face, walking: i > 0, steps: Math.max(0, i - 1) * 19 })
        assert.equal(draw.frame, frame, id)
        assert.equal(draw.height, size, id)
        assert.equal(draw.top, -0.92 * size, id)
        return headWidth(alpha, frame) * draw.width / cellSize
      })
      assert.ok(Math.max(...widths) <= 1.07 * Math.min(...widths), id + ' face ' + face + ' widths ' + widths)
    }
  }
})
