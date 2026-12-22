import test from 'node:test'
import assert from 'node:assert/strict'
import { askButler, butler, butlerTopics, hintCost } from './butler.ts'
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

test('Butler answers cost coins, not time', () => {
  for (const mode of [0, 1, 2]) {
  const s = generate(765, mode, 2)
  s.room = diningRoom
  s.coins = hintCost * 4
  const night = structuredClone(s.night)
  assert.ok(askButler(s, 1))
  assert.equal(askButler(s, 1), undefined)
  assert.ok(askButler(s, 2))
  assert.ok(askButler(s, 3))
  assert.equal(s.coins, hintCost)
  assert.equal(s.elapsed, 0)
  assert.deepEqual(s.night, night)
  s.coins = hintCost - 1
  assert.equal(askButler(s, 4), undefined)
  assert.equal(s.coins, hintCost - 1)

  }
})

test('Hints cost three coins and reveal an unknown lead after examining the body', () => {
  for (let seed = 0; seed < 150; seed++) {
    const s = generate(seed, seed % 3, seed % 5)
    s.room = diningRoom
    s.body = true
    s.coins = 3
    const i = s.level >= 4 ? 2 : 1
    const first = askButler(s, 0)
    assert.equal(s.coins, 0)
    assert.equal(s.elapsed, 0)
    assert.deepEqual(s.hinted, [i])
    assert.ok(first.reply.includes(roomOf(s.spots[i])))
    assert.ok(!first.reply.toLowerCase().includes(furnishing(s.spots[i]).name.toLowerCase()))
    assert.ok(!first.reply.includes(guestName(s, s.witnesses[i - 1])))
    s.searched.push(s.spots[i])
    const saved = JSON.parse(JSON.stringify(s))
    assert.equal(askButler(saved, 0), undefined)
    assert.equal(saved.butlerNotes[0].reply, first.reply)
    assert.equal(saved.coins, 0)
  }
})

test('Redundant hints are free; answers do not advance the clock', () => {
  const s = generate(765, 0, 0)
  s.room = diningRoom
  s.body = true
  s.asked.push(s.witnesses[0])
  s.searched.push(s.spots[2])
  s.coins = hintCost
  assert.equal(askButler(s, 0), undefined)
  assert.equal(s.elapsed, 0)
  s.elapsed = dawn - 5
  assert.equal(s.coins, hintCost)
  assert.ok(askButler(s, 1))
  assert.equal(s.elapsed, dawn - 5)
  assert.equal(askButler(s, 2), undefined)
  assert.equal(s.coins, 0)
})

test('All openings share the summons and anonymous dinner, with no leftover auction or fixed host', () => {
  const variants = new Set()
  for (let seed = 0; seed < 1500; seed++) {
    const s = generate(seed, seed % 3, seed % 5)
    s.coins = hintCost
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
test('Legacy saves and repeat hint purchases use the coin balance', () => {
  const s = generate(765, 0, 0)
  s.room = diningRoom
  s.body = true
  delete s.coins
  delete s.hinted
  assert.equal(askButler(s, 0), undefined)
  s.coins = 2
  assert.equal(askButler(s, 0), undefined)
  assert.equal(s.coins, 2)
  s.coins = 6
  const first = askButler(s, 0)
  const second = askButler(s, 0)
  assert.ok(first && second)
  assert.equal(s.coins, 0)
  assert.equal(s.elapsed, 0)
  assert.equal(new Set(s.hinted).size, 2)

})
test('Furnishing coin rewards occur at most once per search', () => {
  let wins = 0
  for (let seed = 0; seed < 100; seed++) {
    const s = generate(seed, 0, 0)
    s.room = 0
    delete s.coins
    assert.ok(investigate(s, 'search', 0))
    const coins = s.coins ?? 0
    wins += coins
    assert.ok(coins === 0 || coins === 1)
    assert.equal(investigate(s, 'search', 0), false)
    assert.equal(s.coins ?? 0, coins)
  }
  assert.ok(wins > 0 && wins < 100)
})