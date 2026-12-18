import { test } from 'node:test'
import assert from 'node:assert/strict'
import { foot, stride } from './walk.ts'
import { Stage } from './stage.ts'

test('The support foot stays planted while the other foot swings through', () => {
  for (let i = 0; i < 50; i++) {
    const phase = i / 100
    const support = foot(phase)
    assert.equal(support.lift, 0)
    assert.ok(Math.abs(phase * stride + support.x - foot(0).x) < 1e-8)
    if (i > 0) assert.ok(foot(phase + 0.5).lift > 0)
  }
  assert.equal(foot(0.5).x, -foot(0).x)
  assert.ok(Math.abs(foot(1).x - foot(0).x) < 1e-8)
})

test('Both profiles face the direction of travel for the full cycle and on release', () => {
  globalThis.document = { createElement: () => ({}) }
  globalThis.Image = class {
    naturalWidth = 960
  }
  globalThis.Path2D = class {}
  const frames = []
  const stack = []
  let flip = 1
  const ctx = {
    save() {
      stack.push(flip)
    },
    restore() {
      flip = stack.pop()
    },
    scale(x) {
      flip *= Math.sign(x)
    },
    translate() {},
    rotate() {},
    clip() {},
    drawImage(_, x, y) {
      frames.push({ cell: (x + 4 * y) / 240, flip })
    },
  }
  const stage = new Stage({ getContext: () => ctx }, {}, () => {})
  stage.shadow = () => {}
  stage.room = stage.id = 0
  for (const [key, sign, idle] of [
    ['d', 1, 3],
    ['a', -1, 1],
  ]) {
    stage.keys.add(key)
    const start = stage.hero.steps
    while (stage.hero.steps - start < stride) {
      stage.update(1 / 60)
      assert.ok(stage.hero.walking)
      stage.person(-1, stage.hero)
      assert.ok(frames.some(({ cell, flip }) => cell === 5 && flip === sign))
      assert.ok(frames.every(({ cell }) => cell === 5 || cell === 6))
      frames.length = 0
    }
    stage.keys.clear()
    stage.update(1 / 60)
    stage.person(-1, stage.hero)
    assert.deepEqual(frames.splice(0), [{ cell: idle, flip: 1 }])
    assert.equal(stack.length, 0)
  }
  stage.hero.x = 45
  stage.keys.add('a')
  const stopped = stage.hero.steps
  stage.update(1 / 60)
  assert.equal(stage.hero.walking, false)
  assert.equal(stage.hero.steps, stopped)
})
