import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { distance, rooms } from './house.ts'
import { observations } from './observations.ts'
import { generate, locate, investigate, investigateFree, objective, resolve, rookie, rank } from './case.ts'
import { sceneArt, hitTarget, targets } from './stage.ts'
import { open, route } from './path.ts'
import { files, Sound } from './audio.ts'

test('Learning a lead never changes a search marker or names the furnishing in the HUD', () => {
  for (const mode of [0, 1, 2]) {
    const s = generate(54, mode, 0)
    const pins = () => targets(s).filter((m) => m.kind === 'search')
    for (const [i, spot] of s.spots.entries()) {
      s.room = Math.floor(spot / 4)
      const before = pins()
      if (i === 0) s.body = true
      else s.asked.push(s.witnesses[i - 1])
      assert.deepEqual(pins(), before)
      assert.ok(pins().every((m) => !m.hot))
      if (mode === 0) assert.match(objective(s), /^Who killed /)
      else assert.equal(objective(s), 'Investigate the ' + rooms[s.room].name)
      s.searched.push(spot)
      assert.deepEqual(
        pins()
          .filter((m) => m.done)
          .map((m) => m.id),
        [spot],
      )
    }
  }
})

test('A guest in front of a furnishing can be questioned without searching it', () => {
  const s = generate(12, 0, 0)
  s.room = rooms.findIndex((r) => r.name === 'Dining Room')
  const table = rooms[s.room].items.find((p) => p.name === 'Banquet table')
  const markers = targets(s, [{ x: table.x, y: table.y + 105 }])
  const p = { x: table.x, y: table.y - 46 }
  assert.equal(markers[hitTarget(markers, p)].kind, 'ask')
  assert.equal(markers[hitTarget(markers, { ...p, x: p.x + 85 })].name, 'Banquet table')
  assert.equal(hitTarget(markers, { x: 0, y: 0 }), -1)
})

test('Every furnishing has a clear approach, a specific observation and artwork', () => {
  const s = generate(34, 1, 0)
  assert.equal(observations.length, 36)
  for (const [i, room] of rooms.entries()) {
    for (const asset of sceneArt(s, i)) assert.ok(existsSync('public/assets/' + asset), asset)
    let start = { x: 591, y: 547 }
    for (const p of room.items.slice(0, 4)) {
      const end = { x: p.x + (p.x < 350 ? 87 : p.x > 820 ? -85 : 0), y: p.y + 55 }
      const steps = route(i, start, end)
      assert.ok(
        steps.every((step) => open(i, step)),
        p.name,
      )
      start = steps.at(-1) ?? start
      assert.ok(distance(start, p) < 130, p.name)
    }
  }
})
test('Interrogations, confession, archive and progression survive a save round trip', () => {
  const s = JSON.parse(JSON.stringify(generate(456, 0, 0)))
  const question = (kind) => {
    s.room = locate(s, s.killer)
    assert.ok(investigate(s, kind, s.killer))
  }
  question('ask')
  assert.ok(investigateFree(s, 'host', s.killer))
  question('press')
  for (const p of [...s.spots, ...s.pages.slice(0, 3)]) {
    s.room = Math.floor(p / 4)
    assert.ok(investigate(s, 'search', p))
  }
  const verdict = () => resolve(s, rookie(), s.killer, s.method, s.motive, true)
  assert.equal(verdict().confession, false)
  s.room = locate(s, s.killer)
  assert.ok(investigateFree(s, 'register', s.killer))
  question('confront')
  const result = verdict()
  assert.ok(result.correct && result.archive && result.confession)
  assert.deepEqual(result.next.pages, [0, 1, 2])
  assert.equal(rank(result.next.xp), 1)
  assert.deepEqual([0, 80, 210, 390, 620].map(rank), [0, 1, 2, 3, 4])
})
function setupAudio(t) {
  for (const file of Object.values(files)) assert.ok(existsSync('public/assets/audio/' + file))
  const clips = new Map()
  globalThis.document = { hidden: false }
  globalThis.Audio = class {
    paused = true
    constructor(src) {
      clips.set(src, this)
    }
    async play() {
      this.paused = false
    }
    pause() {
      this.paused = true
    }
  }
  globalThis.window = globalThis
  const buffer = {}
  const steps = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, './assets/audio/footsteps.mp3')
    return { arrayBuffer: async () => new ArrayBuffer(0) }
  })
  globalThis.AudioContext = class {
    currentTime = 0
    async decodeAudioData() {
      return buffer
    }
    createBufferSource() {
      return {
        connect: (node) => node,
        start(time, offset, duration) {
          assert.equal(this.buffer, buffer)
          steps.push({ time, offset, duration })
        },
      }
    }
    createGain() {
      return { connect() {}, gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {} } }
    }
  }
  const prefs = { effects: 85, music: 50, mute: false }
  const mixer = new Sound(prefs)
  mixer.start()
  return { mixer, prefs, clips, steps }
}
test('The Foggy Case crossfades into the case score and returns on the title screen', (t) => {
  const { mixer, prefs, clips } = setupAudio(t)
  const tick = (room, count = 30) => {
    for (let i = 0; i < count; i++) mixer.tick(room, { x: 0, y: 0 }, false, 0.1)
  }
  tick(-1)
  const title = clips.get('./assets/audio/The Foggy Case.mp3')
  const score = './assets/audio/Midnight in the Static.mp3'
  assert.ok(title.loop && !title.paused && title.volume > 0)
  assert.ok(!clips.has(score))
  const level = title.volume
  tick(2, 1)
  assert.ok(title.volume < level && title.volume > 0 && clips.get(score).volume > 0)
  tick(2)
  assert.ok(title.paused && !clips.get(score).paused)
  prefs.music /= 2
  tick(-1)
  assert.ok(!title.paused && clips.get(score).paused)
  assert.ok(Math.abs(title.volume - level / 2) < 0.001)
  prefs.mute = true
  mixer.update()
  tick(-1)
  assert.ok(title.paused)
})
test('Blocked title autoplay waits for an interaction before retrying', async (t) => {
  const { prefs, clips } = setupAudio(t)
  const menu = new Sound(prefs)
  const prompts = []
  menu.onTitleBlocked = (blocked) => prompts.push(blocked)
  let attempts = 0
  t.mock.method(Audio.prototype, 'play', async function () {
    if (++attempts === 1) throw new DOMException('Autoplay blocked', 'NotAllowedError')
    this.paused = false
  })
  const tick = () => menu.tick(-1, { x: 0, y: 0 }, false, 0.1)
  tick()
  await new Promise((resolve) => setImmediate(resolve))
  tick()
  tick()
  assert.deepEqual(prompts, [true])
  assert.equal(attempts, 1)
  menu.start()
  assert.equal(attempts, 2)
  assert.deepEqual(prompts, [true])
  await new Promise((resolve) => setImmediate(resolve))
  assert.deepEqual(prompts, [true, false])
  assert.ok(!clips.get('./assets/audio/The Foggy Case.mp3').paused)
})
test('Footfalls play distinct short samples immediately and respect effects and mute', async (t) => {
  const { mixer, prefs, steps } = setupAudio(t)
  await new Promise((resolve) => setImmediate(resolve))
  const tick = (step) => mixer.tick(-1, { x: 0, y: 0 }, step, 1 / 60)
  tick(true)
  assert.equal(steps.length, 1)
  assert.equal(steps[0].time, 0)
  assert.ok(steps[0].offset > 0 && steps[0].duration <= 0.35)
  tick(false)
  prefs.effects = 0
  mixer.update()
  tick(true)
  prefs.effects = 65
  prefs.mute = true
  mixer.update()
  tick(true)
  assert.equal(steps.length, 1)
  prefs.mute = false
  mixer.update()
  tick(true)
  assert.equal(steps.length, 2)
  assert.notEqual(steps[0].offset, steps[1].offset)
})
test('Fountain gets louder nearby and fades away on exit. Muting stops all loops', (t) => {
  const { mixer, prefs, clips } = setupAudio(t)
  const tick = (room, x, y) => {
    for (let i = 0; i < 100; i++) mixer.tick(room, { x, y }, false, 0.03)
  }
  tick(2, 60, 560)
  const water = clips.get('./assets/audio/fountain.mp3'),
    far = water.volume
  tick(2, 550, 324)
  assert.ok(!water.paused && water.volume > far && far > 0)
  tick(4, 550, 324)
  assert.ok(water.paused)
  assert.ok(!clips.get('./assets/audio/ticktock-loop.wav').paused)
  prefs.mute = true
  mixer.update()
  assert.ok([...clips.values()].every((clip) => clip.paused))
})
