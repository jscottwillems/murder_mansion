import test from 'node:test'
import assert from 'node:assert/strict'
import {
  generate,
  investigate,
  investigateFree,
  conversation,
  laterReport,
  known,
  interviewNote,
  guestName,
} from './case.ts'
import { rooms, roomOf } from './house.ts'
import { advanceNight, canStrike, deathOf, locate, occupants } from './night.ts'
import { targets, sceneArt, sheet } from './stage.ts'

test('A strike needs a living target, five shared minutes, privacy and a clear cooldown', () => {
  const s = generate(3109, 0, 0)
  const n = s.night
  const [g, witness, crowd] = s.order.filter(
    (id) => id !== s.killer && s.traits[id].filter((v, i) => v === s.truth[i]).length < 2,
  )
  const room = (s.scene + 1) % rooms.length
  n.location.fill(s.scene)
  n.location[g] = n.location[s.killer] = room
  assert.equal(canStrike(s, g, 24, 5), false)
  assert.equal(canStrike(s, g, 25, 4), false)
  assert.equal(canStrike(s, g, 25, 5), true)
  n.location[witness] = room
  assert.equal(canStrike(s, g, 25, 5), true)
  n.location[crowd] = room
  assert.equal(canStrike(s, g, 25, 5), false)
  n.location[crowd] = s.scene
  s.room = room
  assert.equal(canStrike(s, g, 25, 5), false)
  s.room = s.scene
  n.location[g] = s.room
  assert.equal(canStrike(s, g, 25, 5), false)
  n.location[g] = room
  n.ready = 70
  assert.equal(canStrike(s, g, 69, 9), false)
  assert.equal(canStrike(s, g, 70, 9), true)
  s.confronted.push(s.killer)
  assert.equal(canStrike(s, g, 71, 10), false)
})

test('Leaving during a pursuit interrupts the attack and a held interview stops the killer', () => {
  const s = generate(333, 0, 0)
  s.elapsed = 40
  const n = s.night
  n.next.fill(200)
  n.next[s.killer] = 41
  const control = structuredClone(s)
  advanceNight(control, 6)
  const d = control.night.deaths[0]
  assert.equal(d.minute, 46)
  const held = structuredClone(s)
  held.room = locate(held, held.killer)
  assert.ok(investigate(held, 'ask', held.killer))
  assert.equal(held.night.deaths.length, 0)
  assert.equal(locate(held, held.killer), held.room)
  n.next[d.guest] = 45
  advanceNight(s, 6)
  assert.equal(n.deaths.length, 0)
  assert.notEqual(locate(s, d.guest), d.room)
})

test('Every paid turn preserves the cast, escape route, room capacity and deduction across saves', () => {
  let empty = false,
    group = false
  const witnessTypes = new Set()
  for (let seed = 1; seed <= 300; seed++) {
    const s = generate(seed * 2023, seed % 3, 0)
    const initial = [...s.night.location]
    assert.ok(investigate(s, 'body', s.victim))
    assert.notDeepEqual(s.night.location, initial)
    const n = s.night
    for (let p = 0; s.elapsed < 360; p++) {
      s.room = Math.floor(p / 4)
      const count = n.deaths.length
      const resume = JSON.parse(JSON.stringify(s))
      assert.ok(investigate(s, 'search', p))
      assert.ok(investigate(resume, 'search', p))
      assert.deepEqual(n, resume.night)
      if (n.deaths.length > count) {
        const d = n.deaths.at(-1)
        assert.notEqual(d.room, s.room)
        assert.notEqual(d.room, locate(s, s.killer))
        assert.ok(d.minute >= 30 && d.minute < 360)
        assert.ok(n.ready >= d.minute + 30 && n.ready < d.minute + 45)
        if (count) assert.ok(d.minute - n.deaths[count - 1].minute >= 30)
      }
      assert.equal(new Set(n.deaths.map((d) => d.room)).size, n.deaths.length)
      assert.equal(deathOf(s, s.killer), undefined)
      for (const i of [0, 1, 2]) {
        assert.ok(
          s.order.some(
            (g) =>
              g !== s.killer && !deathOf(s, g) && s.truth.every((v, j) => i === j || s.traits[g][j] === v),
          ),
        )
      }
    }
    assert.ok(n.deaths.length > 0 && n.deaths.length <= 4)
    const all = []
    for (s.room = 0; s.room < rooms.length; s.room++) {
      const people = targets(s).filter((m) => m.kind === 'ask' || m.kind === 'body')
      empty ||= !people.length
      group ||= occupants(s, s.room).length > 1
      assert.ok(people.length <= 3)
      for (const m of people) {
        all.push(m.id)
        assert.ok(sceneArt(s, s.room).includes(sheet(m.id)))
        assert.equal(m.kind === 'ask', occupants(s, s.room).includes(m.id))
      }
    }
    assert.equal(new Set(all).size, 10)
    assert.equal(all.length, 10)
    for (const { guest: g, room } of n.deaths) {
      s.room = room
      assert.equal(laterReport(s, g), '')
      assert.ok(investigate(s, 'body', g))
      assert.equal(investigate(s, 'body', g), false)
      const i = s.witnesses.indexOf(g)
      if (i < 0) continue
      witnessTypes.add(i)
      assert.ok(known(s, i + 1))
      assert.ok(laterReport(s, g).includes(roomOf(s.spots[i + 1])))
    }
  }
  assert.deepEqual(witnessTypes, new Set([0, 1]))
  assert.ok(empty && group)
})

test('A death preserves the transcript and a lost lead is recovered only on examination', () => {
  const s = generate(952, 0, 0)
  const [a, b] = s.witnesses
  s.room = locate(s, a)
  assert.ok(investigate(s, 'ask', a))
  const past = conversation(s, a).past
  s.body = true
  for (const guest of [a, b]) {
    s.room = locate(s, guest)
    s.night.deaths.push({ guest, minute: 45, room: s.room, examined: false })
    assert.equal(investigateFree(s, 'host', guest), false)
    assert.equal(investigate(s, 'ask', guest), false)
    assert.deepEqual(conversation(s, guest).choices, [])
  }
  assert.deepEqual(conversation(s, a).past, past)
  assert.equal(known(s, 2), false)
  assert.ok(interviewNote(s).includes('belongings of ' + guestName(s, b)))
  const before = s.elapsed
  assert.ok(investigate(s, 'body', b))
  assert.equal(known(s, 2), true)
  assert.equal(s.elapsed, before)
  assert.equal(interviewNote(s), '')
})

test('Older saves keep their existing room assignments without retroactive casualties', () => {
  const s = generate(9188, 1, 0)
  delete s.night
  s.elapsed = 180
  for (let r = 0; r < 9; r++) assert.deepEqual(occupants(s, r), [s.order[(r + 2) % 9]])
  assert.deepEqual(s.night.deaths, [])
})
