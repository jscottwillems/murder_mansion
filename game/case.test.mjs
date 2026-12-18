import test from 'node:test'
import assert from 'node:assert/strict'
import {
  generate,
  locate,
  present,
  investigate,
  price,
  time,
  known,
  evidence,
  rookie,
  rank,
  resolve,
  documents,
} from './case.ts'
import { rooms } from './house.ts'

test('Every case has one solution, ambiguous pairs and a reachable trail before dawn', () => {
  const used = new Set()
  for (let seed = 1; seed <= 5000; seed++) {
    const s = generate(seed, seed % 3, 0)
    assert.equal(new Set([...s.order, s.victim]).size, 10)
    assert.equal(new Set([...s.spots, ...s.pages]).size, 12)
    s.spots.forEach((p) => used.add(p))
    const match = (except) =>
      s.order.filter((g) => s.truth.every((v, i) => i === except || s.traits[g][i] === v))
    assert.deepEqual(match(-1), [s.killer])
    assert.ok(s.body === false && investigate(s, 'body', 0))
    for (const [i, p] of s.spots.entries()) {
      assert.ok(match(i).length > 1)
      if (i) {
        const g = s.witnesses[i - 1]
        s.room = locate(s, g)
        assert.ok(investigate(s, 'ask', g))
      }
      assert.ok(known(s, i))
      s.room = Math.floor(p / 4)
      assert.ok(investigate(s, 'search', p))
      assert.ok(!investigate(s, 'search', p))
    }
    assert.ok(s.elapsed < 360 && evidence(s).every(Boolean))
    const result = resolve(s, rookie(), s.killer, s.method, s.motive, true)
    assert.ok(result.correct && rank(result.next.xp) >= 1 && !result.archive)
  }
  assert.equal(used.size, 36)
})
test('Interview previews match the clock for paid and free questions through dawn', () => {
  for (const mode of [0, 1, 2]) {
    const s = generate(3487, mode, 2)
    for (let i = 0; i < 3; i++) {
      s.room = i
      const preview = time(s, price(s, true))
      if (i < 2) assert.equal(preview, '12:00 AM')
      assert.ok(investigate(s, 'ask', present(s, i)))
      assert.equal(time(s), preview)
    }
    while (s.elapsed < 360) {
      const preview = time(s, price(s))
      const id = s.searched.length
      s.room = Math.floor(id / 4)
      assert.ok(investigate(s, 'search', id))
      assert.equal(time(s), preview)
    }
    assert.equal(time(s), '6:00 AM')
  }
})
test('Clock, gear, publication and loss', () => {
  const s = generate(3487, 1, 2)
  for (let i = 0; i < 3; i++) {
    s.room = i
    assert.equal(investigate(s, 'ask', present(s, i)), true)
  }
  assert.equal(s.elapsed, 30)
  for (let p = 0; p < 36; p++) {
    s.room = Math.floor(p / 4)
    investigate(s, 'search', p)
  }
  assert.equal(s.elapsed, 360)
  assert.equal(s.searched.length, 11)
  assert.ok(!investigate(s, 'body', 0))
  const r = resolve(s, rookie(), s.killer, (s.method + 1) % 3, s.motive, true)
  assert.ok(!r.correct && r.next.wins === 0 && r.next.cases === 1)
  assert.equal(r.archive, documents(s).length >= 3)
  assert.equal(rooms.flatMap((r) => r.items.filter((p) => p.name)).length, 36)
})
