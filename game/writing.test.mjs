import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cast,
  conversation,
  generate,
  report,
  interviewNote,
  question,
  showEvidence,
  canFollowUp,
  investigate,
  investigateFree,
  locate,
  testimony,
  confrontation,
  exhibit,
  finding,
  objective,
  motives,
  methods,
} from './case.ts'
import { furnishing, roomOf } from './house.ts'
import { observations } from './observations.ts'

test('All eight combinations use the matching glove, engraved key and sealed letter', () => {
  // Rows as painted in evidence.png. Each column varies independently.
  const rows = [
    ['Blue satin', 'North stair', 'Rose'],
    ['Black wool', 'West stair', 'Thistle'],
  ]
  for (let mask = 0; mask < 8; mask++) {
    const s = generate(mask + 1, 0, 0)
    s.truth = rows[0].map((_, i) => rows[(mask >> i) & 1][i])
    for (const [i, spot] of s.spots.entries()) {
      const item = exhibit(s, i)
      assert.equal(item.column, i)
      assert.equal(rows[item.row][item.column], s.truth[i])
      assert.ok(item.detail.includes(s.truth[i]))
      assert.ok(finding(s, spot).includes(s.truth[i].toLowerCase()))
    }
    assert.ok(finding(s, s.spots[1]).includes('“' + s.truth[1][0] + '”'))
  }
})

test('Each guest can testify about every hiding place in direct and descriptive modes', () => {
  const roles = new Set()
  for (const mode of [0, 1, 2]) {
    for (let g = 0; g < cast.length; g++) {
      // Pick a cast with this guest alive and swap roles to test the prose independently of the draw.
      const s = generate(g + 1, mode, 0)
      const other = s.order.find((i) => i !== g)
      if (s.victim === g) {
        s.order[s.order.indexOf(other)] = g
        s.victim = other
      }
      const remaining = s.order.filter((i) => i !== g)
      for (const [role, witnesses] of [
        [0, remaining.slice(0, 2)],
        [1, [g, remaining[0]]],
        [2, [remaining[0], g]],
      ]) {
        s.witnesses = witnesses
        roles.add(cast[g].id + role)
        for (let p = 0; p < 36; p++) {
          if (role) s.spots[role] = p
          else s.pages[s.order.indexOf(g)] = p
          const line = testimony(s, g)
          const mark = mode ? observations[p][0] : furnishing(p).name.toLowerCase()
          assert.ok(line.includes(mark + ' in the ' + roomOf(p)), line)
          assert.doesNotMatch(line, /[{}]|undefined|null|\b(the|in|by|a) \1\b/i)
          assert.match(question(s, g), /\?$/)
          assert.doesNotMatch(line, /\b(letter|threat|glove|key|wax|seal|blackmail|blue case|page)\b/i)
          if (role === 2) assert.ok(line.includes(cast[s.victim].name))
        }
      }
    }
  }
  assert.equal(roles.size, 30)
})

test('Standard names both witnesses in the report without giving an order or a destination', () => {
  const s = generate(132, 0, 0)
  const [a, b] = s.witnesses
  assert.equal(interviewNote(s), '')
  s.body = true
  assert.ok(report(s).includes('Interview ' + cast[a].name + ' and ' + cast[b].name + '.'))
  const goal = 'Who killed ' + cast[s.victim].name + '?'
  assert.equal(objective(s), goal)
  s.asked.push(b)
  assert.equal(interviewNote(s), 'Interview ' + cast[a].name + '.')
  s.searched.push(s.spots[0])
  assert.equal(objective(s), goal)
  s.asked.push(a)
  assert.equal(interviewNote(s), '')
  assert.equal(objective(s), goal)
})

test('Written leads agree with evidence, including searches before examining the victim', () => {
  const variants = new Set()
  for (let i = 0; i < 800; i++) {
    const s = generate(i * 49999, i % 3, i % 5)
    variants.add(s.method + '-' + s.motive)
    assert.ok(report(s).includes(methods[s.method][1]))
    assert.ok(finding(s, s.spots[2]).includes(motives[s.motive][2]))
    assert.ok(finding(s, s.spots[1]).includes(s.truth[1].toLowerCase()))
    assert.ok(finding(s, s.spots[0]).includes(s.truth[0].toLowerCase()))
    for (const g of s.order) {
      const response = confrontation(s, g)
      if (g === s.killer) {
        assert.ok(response.includes('I killed ' + cast[s.victim].name), response)
        assert.doesNotMatch(response, /[{}]|undefined|null/)
        const reason = cast[g].voice.reasons[s.motive].replaceAll(
          '{first}',
          cast[s.victim].name.split(' ')[0],
        )
        assert.ok(response.endsWith(reason))
      } else
        assert.ok(
          s.traits[g].some((value, j) => value !== s.truth[j] && response.includes(value.toLowerCase())),
          response,
        )
    }
    assert.doesNotMatch(finding(s, s.spots[2]), /fits the break/)
    s.searched.push(...s.spots)
    assert.match(finding(s, s.spots[2]), /fits the break/)
    assert.match(objective(s), /Examine the body/)
    s.body = true
    assert.match(objective(s), s.mode === 0 ? /^Who killed / : /journal/)
    s.elapsed = 360
    assert.match(objective(s), /accusation/)
  }
  assert.equal(variants.size, 9)
})

test('Only discoveries from this interview and this case unlock follow-ups', () => {
  const unseen = /\b(letter|threat|glove|key|wax|seal|blackmail|blue case|page)\b/i
  const variants = new Set()
  for (let seed = 1; seed <= 120; seed++) {
    const sample = generate(seed * 97191, seed % 3, seed % 5)
    // Exercise every follow-up with a living speaker. night.test covers interrupted interviews.
    sample.night.ready = 360
    for (const g of sample.order) {
      const index = sample.witnesses.indexOf(g)
      const p = index < 0 ? sample.pages[sample.order.indexOf(g)] : sample.spots[index + 1]
      const kind = ['page', 'key', 'letter'][index + 1]
      variants.add(kind + g)
      for (const searchFirst of [true, false]) {
        const s = structuredClone(sample)
        const v = cast[g].voice
        assert.doesNotMatch(
          [v.greeting, v.host, v.followUp, v.secret, question(s, g), report(s)].join(' '),
          unseen,
        )
        s.room = locate(s, g)
        assert.equal(canFollowUp(s, g), false)
        assert.equal(investigate(s, 'press', g), false)
        assert.equal(investigateFree(s, 'show', g), false)
        assert.ok(investigateFree(s, 'host', g))
        assert.ok(canFollowUp(s, g))
        assert.equal(s.elapsed, 0)
        const search = () => {
          s.room = Math.floor(p / 4)
          assert.ok(investigate(s, 'search', p))
        }
        if (searchFirst) search()
        assert.equal(showEvidence(s, g), undefined)
        const original = question(s, g)
        s.room = locate(s, g)
        assert.ok(investigate(s, 'ask', g))
        s.room = s.scene
        assert.ok(investigate(s, 'body', s.victim))
        assert.equal(question(s, g), original)
        if (!searchFirst) {
          assert.equal(showEvidence(s, g), undefined)
          search()
        }
        s.room = locate(s, g)
        const before = s.elapsed
        assert.ok(investigateFree(s, 'show', g))
        assert.equal(s.elapsed, before)
        const saved = JSON.parse(JSON.stringify(s))
        assert.equal(question(saved, g), original)
        assert.ok(showEvidence(saved, g).prompt.includes(kind))
        for (const t of [...conversation(saved, g).past, ...conversation(saved, g).choices]) {
          assert.doesNotMatch(t.prompt + t.reply, /[{}]|undefined|null/)
          assert.match(t.prompt, /\?$/)
        }
        assert.equal(conversation(saved, g).past.at(-1).reply, showEvidence(saved, g).reply)
        assert.deepEqual(
          conversation(saved, g).past.map((t) => t.action),
          ['host', 'ask', 'show'],
        )
        assert.deepEqual(saved.shown, [g])
      }
    }
  }
  assert.equal(variants.size, 30)
})

test('Personal conversations keep their order and stay available when the last clue is found', () => {
  const victims = new Set(),
    guests = new Set(),
    motives = new Set()
  for (let seed = 0; seed < 240; seed++) {
    const s = generate(seed * 75619, seed % 3, 0)
    s.night.ready = 360
    const actions = (g) => conversation(s, g).choices.map((t) => t.action)
    assert.ok(s.order.every((g) => !actions(g).includes('keepsake')))
    assert.ok(investigate(s, 'body', s.victim))
    const friends = s.order.filter((g) => actions(g).includes('keepsake'))
    assert.equal(friends.length, 1)
    const g = friends[0]
    victims.add(s.victim)
    guests.add(g)
    s.room = locate(s, g)
    assert.ok(investigateFree(s, 'keepsake', g))
    assert.ok(investigateFree(s, 'host', g))
    assert.ok(actions(g).includes('press'))
    assert.ok(!actions(g).includes('register'))
    s.searched.push(...s.spots)
    assert.ok(actions(g).includes('press'))
    assert.ok(investigate(s, 'press', g))
    assert.deepEqual(
      conversation(s, g).past.map((x) => x.action),
      ['keepsake', 'host', 'press'],
    )
    assert.ok(!actions(s.killer).includes('confront'))
    s.room = locate(s, s.killer)
    assert.ok(investigateFree(s, 'register', s.killer))
    assert.ok(investigate(s, 'confront', s.killer))
    s.room = locate(s, s.killer)
    assert.deepEqual(actions(s.killer), ['account'])
    assert.ok(investigateFree(s, 'account', s.killer))
    const closed = conversation(s, s.killer)
    assert.equal(closed.choices.length, 0)
    assert.equal(closed.past.at(-1).action, 'account')
    assert.ok(closed.past.at(-1).reply.endsWith(cast[s.killer].voice.aftermath))
    assert.deepEqual(closed, conversation(JSON.parse(JSON.stringify(s)), s.killer))
    motives.add(s.motive + '-' + s.method)
  }
  assert.equal(victims.size, 10)
  assert.equal(guests.size, 10)
  assert.equal(motives.size, 9)
})
