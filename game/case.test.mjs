import test from 'node:test'
import assert from 'node:assert/strict'
import {
  generate,
  cast,
  guestName,
  restoreGuestNames,
  openingFor,
  previousCase,
  report,
  greeting,
  conversation,
  methods,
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
import { targets } from './stage.ts'
import { givenNames } from './names.ts'

test('Each portrait draws first names only from its matching pool, regardless of case role', () => {
  const portraits = {
    male: ['accountant', 'antiquarian', 'chauffeur', 'correspondent', 'magician', 'surgeon'],
    female: ['columnist', 'curator', 'debutante', 'vocalist'],
  }
  const all = [...givenNames.male, ...givenNames.female, ...cast.map((g) => g.legacyName.split(' ')[0])]
  assert.equal(new Set(all).size, all.length)
  let s
  for (let seed = 0; seed < 500; seed++) {
    s = generate(seed, seed % 3, seed % 5, s)
    for (const [i, guest] of cast.entries()) {
      assert.ok(portraits[guest.pool].includes(guest.id), guest.id)
      const first = guestName(s, i).split(' ')[0]
      assert.ok(givenNames[guest.pool].includes(first), guest.id + ' drew ' + first)
    }
  }
})

test('Loading an old case corrects mismatched names without rerolling the investigation', () => {
  const s = generate(42, 0, 0)
  const correspondent = cast.findIndex((g) => g.id === 'correspondent')
  const columnist = cast.findIndex((g) => g.id === 'columnist')
  s.names[correspondent] = 'Alice Hayes'
  s.names[columnist] = 'George York'
  const expected = structuredClone(s)
  expected.names[correspondent] = 'Robert Hayes'
  expected.names[columnist] = 'Iris York'
  restoreGuestNames(s)
  restoreGuestNames(s)
  assert.deepEqual(s, expected)
  assert.match(greeting(s, correspondent), /^Robert Hayes\./)
  delete s.names
  restoreGuestNames(s)
  assert.equal(guestName(s, correspondent), 'Robert Hart')
})

test('Nearby seeds draw from the whole cast and replay deterministically', () => {
  const victims = new Set()
  for (let seed = 0; seed < 100; seed++) {
    const s = generate(seed, 0, 0)
    victims.add(s.victim)
    assert.deepEqual(generate(seed, 0, 0), s)
  }
  assert.equal(victims.size, cast.length)
})

test('Replacing and finishing cases both carry a bounded history across reloads', () => {
  const history = []
  const parts = (s) => s.names.flatMap((name) => name.split(' '))
  for (let i = 0; i < 500; i++) {
    const last = history.at(-1)
    const previous = last && i % 2 ? previousCase(last) : last
    const s = generate(i < 100 ? 42 : i, i % 3, i % 5, previous)
    assert.equal(new Set(parts(s)).size, cast.length * 2)
    if (last) {
      assert.equal(new Set([...parts(last), ...parts(s)]).size, cast.length * 4)
      for (const key of ['killer', 'method', 'motive']) assert.notEqual(s[key], last[key])
      assert.equal(new Set([...s.witnesses, ...last.witnesses]).size, 4)
      for (const [key, count] of [['victim', 4], ['scene', 3], ['opening', 2]]) {
        assert.ok(history.slice(-count).every((run) => run[key] !== s[key]))
      }
      assert.deepEqual(s, generate(s.seed, s.mode, s.level, previousCase(last)))
    }
    history.push(JSON.parse(JSON.stringify(s)))
  }
})

test('The body, keepsake, introductions and confession agree with the saved roster', () => {
  const victims = new Set()
  const openings = new Set()
  for (let seed = 0; seed < 120; seed++) {
    const s = generate(seed, 0, 0)
    victims.add(s.victim)
    openings.add(openingFor(s).title)
    assert.equal(targets(s).find((m) => m.kind === 'body').name, s.names[s.victim])
    s.body = true
    s.confronted.push(s.killer)
    const scene = report(s)
    assert.ok(scene.includes(openingFor(s).trace))
    assert.ok(scene.includes(s.names[s.victim]))
    assert.ok(greeting(s, s.witnesses[0]).includes(methods[s.method][2]))
    const lines = [scene]
    for (const g of s.order) {
      const [first, last] = s.names[g].split(' ')
      const hello = greeting(s, g)
      assert.ok(hello.includes(cast[g].id === 'surgeon' ? 'Dr ' + last : s.names[g]))
      lines.push(hello)
      for (const turn of conversation(s, g).choices) {
        lines.push(turn.prompt, turn.reply)
        if (turn.action === 'keepsake') {
          assert.ok(scene.includes(last))
          assert.ok(turn.prompt.includes(first) || turn.prompt.includes(last))
        }
        if (turn.action === 'account') assert.ok(turn.reply.includes(s.names[s.victim].split(' ')[0]))
      }
    }
    const text = lines.join(' ')
    assert.doesNotMatch(text, /[{}]|undefined|null/)
    assert.ok(cast.every((g) => !text.includes(g.legacyName)))
    assert.equal(report(JSON.parse(JSON.stringify(s))), scene)
  }
  assert.equal(victims.size, cast.length)
  assert.equal(openings.size, 5)
})

test('Older saves keep their original identities and get a fallback invitation when resumed', () => {
  const s = generate(20, 0, 0)
  delete s.names
  delete s.opening
  delete s.recent
  s.method = 1
  assert.equal(guestName(s, 0), 'Otis Bell')
  assert.match(greeting(s, 8), /^Dr Moss\./)
  assert.match(report(s), /On the back of the unsigned card/)
  assert.doesNotMatch(report(s), /[{}]|undefined/)
  assert.notEqual(generate(20, 0, 0, previousCase(s)).victim, s.victim)
})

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
