import assert from 'node:assert/strict'
import test from 'node:test'
import { Sound } from './audio.ts'
import { evidence, generate, investigate, locate } from './case.ts'

for (const kind of ['search', 'ask']) {
  test(`${kind}: a coin is optional, never replaces the result and cannot repeat after reload`, () => {
    for (const [seed, reward] of [[0, 1], [4, 0]]) {
      const s = generate(seed, 0, 0)
      delete s.coins
      const id = kind === 'search' ? s.spots[0] : s.witnesses[0]
      s.room = kind === 'search' ? Math.floor(id / 4) : locate(s, id)
      assert.ok(investigate(s, kind, id))
      assert.ok(kind === 'search' ? evidence(s)[0] : s.asked.includes(id))
      assert.equal(s.coins ?? 0, reward)
      const restored = JSON.parse(JSON.stringify(s))
      assert.equal(investigate(restored, kind, id), false)
      assert.equal(restored.coins ?? 0, reward)
    }
  })
}

test('coin chime uses rising notes and respects mute, effects and tab visibility', (t) => {
  const prefs = { mute: false, effects: 65 }
  const sound = new Sound(prefs)
  const tone = t.mock.method(sound, 'tone', () => {})
  globalThis.document = { hidden: false }
  t.after(() => { delete globalThis.document })
  sound.cue('coin')
  const notes = tone.mock.calls.map((call) => call.arguments)
  assert.ok(notes.some(([hz, , , delay]) => delay > 0 && hz > notes[0][0]))
  tone.mock.resetCalls()
  prefs.mute = true
  sound.cue('coin')
  prefs.mute = false
  prefs.effects = 0
  sound.cue('coin')
  prefs.effects = 65
  document.hidden = true
  sound.cue('coin')
  assert.equal(tone.mock.callCount(), 0)
})
