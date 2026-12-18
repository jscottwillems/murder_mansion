import { test } from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { cast } from './case.ts'
import { sheet, Stage } from './stage.ts'
import { cellSize } from './walk.ts'

// The top of each upright figure starts at y=24. Measure the widest
// continuous run above the shoulders to exclude raised hands and props.
function headWidth(alpha, frame) {
  const stride = cellSize * 4
  const start = Math.floor(frame / 4) * cellSize * stride + (frame % 4) * cellSize
  let widest = 0
  for (let y = 24; y < 78; y++) {
    let run = 0
    for (let x = 0; x < cellSize; x++) {
      run = alpha[start + y * stride + x] > 127 ? run + 1 : 0
      widest = Math.max(widest, run)
    }
  }
  return widest
}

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
