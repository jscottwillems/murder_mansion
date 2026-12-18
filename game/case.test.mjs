import test from 'node:test'
import assert from 'node:assert/strict'
import {
  generate,
  locate,
  investigate,
  investigateFree,
  price,
  time,
  known,
  evidence,
  rookie,
  rank,
  resolve,
  documents,
} from './case.ts'
import { occupants, deathOf } from './night.ts'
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
    assert.ok(s.body === false && investigate(s, 'body', s.victim))
    for (const [i, p] of s.spots.entries()) {
      assert.ok(match(i).length > 1)
      if (i) {
        const g = s.witnesses[i - 1]
        s.room = locate(s, g)
        assert.ok(investigate(s, deathOf(s, g) ? 'body' : 'ask', g))
      }
      assert.ok(known(s, i))
      s.room = Math.floor(p / 4)
      assert.ok(investigate(s, 'search', p))
      assert.ok(!investigate(s, 'search', p))
    }
    assert.ok(s.elapsed <= [130, 190, 225][s.mode] && evidence(s).every(Boolean))
    const result = resolve(s, rookie(), s.killer, s.method, s.motive, true)
    assert.ok(result.correct && rank(result.next.xp) >= 1 && !result.archive)
  }
  assert.equal(used.size, 36)
})
test('Every room has one short, two ordinary and one long search, independent of clue placement', () => {
  for (const mode of [0, 1, 2]) {
    const base = [20, 30, 35][mode]
    const s = generate(3487, mode, 0)
    for (const [r] of rooms.entries()) {
      const prices = [0, 1, 2, 3].map((i) => price(s, 'search', 4 * r + i))
      assert.deepEqual(prices.sort((a, b) => a - b), [base - 5, base, base, base + 5])
    }
  }
})

test('Examinations, statements, follow-ups and confrontations charge their quoted rates', () => {
  for (const mode of [0, 1, 2]) {
    const s = generate(3487, mode, 0)
    const check = (kind, id, expected) => {
      const before = s.elapsed
      assert.equal(price(s, kind, id), expected)
      assert.ok(investigate(s, kind, id))
      assert.equal(s.elapsed - before, expected)
      assert.equal(investigate(s, kind, id), false)
      assert.equal(s.elapsed - before, expected)
    }
    check('body', s.victim, [25, 35, 45][mode])
    s.room = locate(s, s.killer)
    check('ask', s.killer, [15, 25, 30][mode])
    assert.equal(price(s, 'host', s.killer), 0)
    assert.ok(investigateFree(s, 'host', s.killer))
    check('press', s.killer, [10, 15, 20][mode])
    s.searched.push(...s.spots)
    assert.ok(investigateFree(s, 'register', s.killer))
    check('confront', s.killer, [30, 40, 50][mode])
  }
})

test('Interview previews match the clock for paid and free questions through dawn', () => {
  for (const mode of [0, 1, 2]) {
    const s = generate(3487, mode, 2)
    for (let i = 0; i < 3; i++) {
      s.room = i
      const g = occupants(s, i)[0]
      const preview = time(s, price(s, 'ask', g))
      if (i < 2) assert.equal(preview, '12:00 AM')
      assert.ok(investigate(s, 'ask', g))
      assert.equal(time(s), preview)
    }
    while (s.elapsed < 360) {
      const id = s.searched.length
      const preview = time(s, price(s, 'search', id))
      s.room = Math.floor(id / 4)
      assert.ok(investigate(s, 'search', id))
      assert.equal(time(s), preview)
    }
    assert.equal(time(s), '6:00 AM')
  }
})
test('A final search uses exactly the remaining minutes on an old save', () => {
  const s = generate(12, 2, 0)
  s.elapsed = 324
  s.room = 0
  assert.equal(price(s, 'search', 0), 36)
  assert.ok(investigate(s, 'search', 0))
  assert.equal(time(s), '6:00 AM')
  assert.equal(investigate(s, 'search', 1), false)
})

test('Clock, gear, publication and loss', () => {
  const s = generate(3487, 1, 2)
  for (let i = 0; i < 3; i++) {
    s.room = i
    assert.equal(investigate(s, 'ask', occupants(s, i)[0]), true)
  }
  assert.equal(s.elapsed, 25)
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
