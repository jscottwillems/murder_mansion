import test from 'node:test'
import assert from 'node:assert/strict'
import { askButler, butler, butlerCost, butlerTopics, questionsLeft } from './butler.ts'
import {
  assignment,
  cast,
  generate,
  guestName,
  investigate,
  invitation,
  openingFor,
  report,
  finding,
  conversation,
  greeting,
  testimony,
  showEvidence,
} from './case.ts'
import { diningRoom, rooms, roomOf, furnishing } from './house.ts'
import { advanceNight, dawn, canStrike } from './night.ts'
import { targets, hitTarget, sceneArt, butlerArt } from './stage.ts'
import { route } from './path.ts'

test('The butler stays reachable in the Dining Room, outside the cast, before and after the hunt', () => {
  let diningScene = false
  for (let seed = 0; seed < 150; seed++) {
    const s = generate(seed, seed % 3, 0)
    diningScene ||= s.scene === diningRoom
    assert.ok(!s.names.includes(butler))
    for (const step of [0, 120, 240]) {
      advanceNight(s, step)
      assert.ok(s.night.deaths.every((d) => d.room !== diningRoom))
      for (s.room = 0; s.room < rooms.length; s.room++) {
        const markers = targets(s)
        const staff = markers.filter((m) => m.kind === 'butler')
        assert.equal(staff.length, Number(s.room === diningRoom))
        assert.equal(sceneArt(s, s.room).includes(butlerArt), s.room === diningRoom)
        if (!staff.length) continue
        const m = staff[0]
        assert.equal(markers[hitTarget(markers, { x: m.x, y: m.y - 72 })], m)
        assert.ok(![s.victim, s.killer, ...s.order, ...s.witnesses].includes(m.id))
        assert.ok(!canStrike(s, m.id, 100, 10))
        assert.equal(investigate(s, 'body', m.id), false)
        assert.ok(route(s.room, { x: 591, y: 547 }, { x: m.x + 73, y: m.y - 69 }).length)
      }
      s.room = s.scene
    }
  }
  assert.ok(diningScene)
})

test('Two paid questions per case advance the night even with the pocket watch', () => {
  for (const mode of [0, 1, 2]) {
    const s = generate(765, mode, 2)
    const cost = [15, 25, 30][mode]
    delete s.butlerNotes
    s.room = (diningRoom + 1) % rooms.length
    assert.equal(askButler(s, 1), undefined)
    s.room = diningRoom
    assert.ok(butlerTopics(s).length)
    assert.equal(askButler(s, 0), undefined)
    assert.equal(askButler(s, 99), undefined)
    assert.equal(s.elapsed, 0)
    assert.equal(questionsLeft(s), 2)
    const expected = structuredClone(s)
    advanceNight(expected, cost)
    assert.ok(askButler(s, 2))
    assert.deepEqual(s.night, expected.night)
    assert.equal(askButler(s, 2), undefined)
    assert.equal(s.elapsed, cost)
    const saved = JSON.parse(JSON.stringify(s))
    delete saved.butlerNotes[0].index
    assert.equal(questionsLeft(saved), 1)
    assert.equal(askButler(saved, 2), undefined)
    assert.ok(askButler(saved, 3))
    assert.deepEqual(butlerTopics(saved), [])
    assert.equal(askButler(saved, 1), undefined)
    assert.equal(saved.elapsed, cost * 2)
    assert.equal(saved.asked.length, 0)
    assert.equal(questionsLeft(generate(766, mode, 2)), 2)
  }
})

test('One room hint per case, only for an unknown lead after examining the body', () => {
  for (let seed = 0; seed < 150; seed++) {
    const s = generate(seed, seed % 3, seed % 5)
    s.room = diningRoom
    s.body = true
    const i = s.level >= 4 ? 2 : 1
    const first = askButler(s, 0)
    assert.ok(first.reply.includes(roomOf(s.spots[i])))
    assert.ok(!first.reply.toLowerCase().includes(furnishing(s.spots[i]).name.toLowerCase()))
    assert.ok(!first.reply.includes(guestName(s, s.witnesses[i - 1])))
    s.searched.push(s.spots[i])
    const saved = JSON.parse(JSON.stringify(s))
    assert.equal(askButler(saved, 0), undefined)
    assert.equal(saved.butlerNotes[0].reply, first.reply)
    assert.equal(questionsLeft(saved), 1)
  }
})

test('No charge for a redundant hint or a question after dawn', () => {
  const s = generate(765, 0, 0)
  s.room = diningRoom
  s.body = true
  s.asked.push(s.witnesses[0])
  s.searched.push(s.spots[2])
  assert.equal(askButler(s, 0), undefined)
  assert.equal(s.elapsed, 0)
  s.elapsed = dawn - 5
  assert.equal(butlerCost(s), 5)
  assert.ok(askButler(s, 1))
  assert.equal(s.elapsed, dawn)
  assert.equal(askButler(s, 2), undefined)
  assert.equal(questionsLeft(s), 1)
})

test('All openings share the summons and anonymous dinner, with no leftover auction or fixed host', () => {
  const variants = new Set()
  for (let seed = 0; seed < 1500; seed++) {
    const s = generate(seed, seed % 3, seed % 5)
    s.body = true
    s.searched.push(...s.spots, ...s.pages)
    s.asked.push(...s.order)
    s.hosts.push(...s.order)
    variants.add(s.opening + '-' + s.motive + '-' + s.method)
    assert.match(assignment(s), /butler, called you to investigate the murder/)
    assert.ok(assignment(s).includes(guestName(s, s.victim)))
    assert.match(invitation(s), /dinner at Rookwood Hall/)
    const replies = butlerTopics(s).map((t) => t.reply)
    assert.ok(replies.some((t) => t.includes(invitation(s))))
    assert.ok(replies.some((t) => t.includes('never met the owner')))
    const lines = [openingFor(s).cue, report(s), ...replies, ...s.searched.map((p) => finding(s, p))]
    for (const g of s.order) {
      lines.push(greeting(s, g), testimony(s, g), showEvidence(s, g).reply)
      for (const t of conversation(s, g).choices) lines.push(t.prompt, t.reply)
    }
    assert.doesNotMatch(
      lines.join(' '),
      /[{}]|undefined|Sir Edgar|auction|bidder|Mill Row|Miss Ward|steward|speech|first ferry|guarded the door/i,
    )
  }
  assert.equal(variants.size, 75)
  assert.equal(cast.length, 10)
})
