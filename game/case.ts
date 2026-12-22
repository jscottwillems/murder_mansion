import { observations } from './observations.ts'
import { advanceNight, dawn, deathOf, locate, startNight } from './night.ts'
export { locate } from './night.ts'
import { rooms, furnishing, roomOf } from './house.ts'
import { voices } from './voices.ts'
import { keepsakes } from './keepsakes.ts'
import { papers } from './papers.ts'
import { witnesses } from './witnesses.ts'
import { drawNames, givenNames, type NamePool } from './names.ts'

export type FreeQuestion = 'host' | 'show' | 'account' | 'keepsake' | 'register'
export type InterviewAction = FreeQuestion | 'ask' | 'press' | 'confront'

function guest(id: keyof typeof voices, legacyName: string, pool: NamePool, role: string, gait: number) {
  return { id, legacyName, pool, role, gait, voice: voices[id] }
}
// Cast order is part of the saved case format. Name pools follow the character artwork.
export const cast = [
  guest('accountant', 'Otis Bell', 'male', 'Accountant', 0.84),
  guest('antiquarian', 'Felix Crow', 'male', 'Antiques dealer', 0.73),
  guest('chauffeur', 'Jack Vale', 'male', 'Chauffeur', 1.23),
  guest('columnist', 'Iris West', 'female', 'Society columnist', 1.05),
  guest('correspondent', 'Robert Hart', 'male', 'Foreign correspondent', 1.12),
  guest('curator', 'Ada Finch', 'female', 'Botanical curator', 0.91),
  guest('debutante', 'Clara Wynn', 'female', 'Debutante', 1.32),
  guest('magician', 'Silas Pike', 'male', 'Stage magician', 1.18),
  guest('surgeon', 'Edwin Moss', 'male', 'Retired surgeon', 0.67),
  guest('vocalist', 'Viola Reed', 'female', 'Singer', 0.98),
]

export const methods = [
  [
    'Letter opener',
    'A narrow wound below the ribs matches the silver blade under the body. A scrap of envelope is caught between the blade and its ivory handle.',
    'a cry',
    'I’d brought the silver letter opener. I stabbed {first} just below the ribs.',
  ],
  [
    'Bell cord',
    'A deep red groove runs round the neck. The braid left its pattern in the skin. A length of matching cord lies nearby, with a brass pull at one end.',
    'a scuffle',
    'I’d cut down a bell cord. I slipped it round {first}’s neck from behind and pulled.',
  ],
  [
    'Poisoned port',
    'You smell port on the victim’s breath. White crystals cling to the inside of the fallen glass. The second glass of port and the bottle are both clear.',
    'the clink of a falling glass',
    'I poured two glasses of port. I put poison in one and handed it to {first}.',
  ],
  [
    'Bronze statuette',
    'The fatal blow left a crescent above the ear. A small bronze horse lies on its side. Blood fills the matching chip in its heavy base.',
    'a heavy thud',
    'I picked up the bronze horse from the mantel in the hall. I hit {first} with the base.',
  ],
  [
    'Hatpin',
    'A long steel pin has pierced the heart. Only a jet bead shows above the fabric. A matching pin still holds the ribbon on a hat left beside the body.',
    'a short gasp',
    'I took a hat from the cloakroom and pulled out a pin. When {first} leaned in to speak, I pushed it through the coat.',
  ],
] as const
export const motives = [
  [
    'Hide a theft',
    'The killer stole £200 from the hospital collection. The victim had found the bank receipt bearing the thief’s signature.',
    'You’ve got the bank receipt. Give it back and I’ll replace the £200 I took from the collection. If the police see my signature, I’ll go to prison.',
  ],
  [
    'Avenge a death',
    'The victim sent Tom Ellis back into the burning mill for the payroll. The killer blamed the victim for Tom’s death.',
    'You told the inquest Tom ran back in to save a child. I know you sent him in for the payroll. Tonight you’re going to tell me why that money was worth his life.',
  ],
  [
    'End blackmail',
    'The victim had been using stolen files from a private investigator’s office to demand money from the killer every Friday.',
    'You’ve had ten shillings from me every Friday since you found my file. I’m done paying for your silence. I want my file back, including all the copies.',
  ],
] as const
// The invitation brought all ten guests here. The later letter was meant
// for the victim alone. Each opening describes a different copy of the invitation.
const openings = [
  {
    title: 'The unsigned invitation',
    cue: 'Each card arrived by post with a blank space where the host’s name should have been.',
    trace: 'On the back of the unsigned card, the victim wrote',
  },
  {
    title: 'The midnight deadline',
    cue: 'The invitations asked for a written account by midnight.',
    trace: 'In the victim’s pocket you find the start of a statement',
  },
  {
    title: 'The missing photograph',
    cue: 'Each card came with a photograph of the mansion. Someone had cut a figure out of the upstairs window.',
    trace: 'On the back of the photograph, the victim wrote',
  },
  {
    title: 'The newspaper clipping',
    cue: 'Each invitation was folded around the same cutting from the Chronicle.',
    trace: 'In the margin of the cutting, the victim wrote',
  },
  {
    title: 'The hand delivery',
    cue: 'A messenger delivered all ten cards in person and asked for a signature at every door.',
    trace: 'The victim made a note on the invitation',
  },
]
const disputes = [
  {
    invitation: 'I have the original bank records for the hospital collection.',
    note: 'The hospital collection came to £800. Only £600 reached the bank. I finally have the signed receipt.',
    appointment: 'The writer promised to return the missing money. {first} wanted to give them that chance.',
    background:
      'Last winter these ten raised money for the village hospital. Tonight someone put the bank records out for them to inspect. I heard an argument over the total.',
  },
  {
    invitation: 'There is new evidence about the death of Tom Ellis in the mill fire.',
    note: 'I lied at the inquest. Tonight I’ll tell them why Tom Ellis went back into the mill.',
    appointment: '{first} wanted to explain what happened to Tom before anyone went back to the coroner.',
    background:
      'All ten gave evidence after the mill burned. Tom Ellis died going back inside. The inquest said he was looking for a child. Someone wanted that finding reconsidered.',
  },
  {
    invitation: 'The private files stolen from the enquiry agency have been recovered.',
    note: 'Someone knows I made copies of the private files. I’ll collect one last payment tonight.',
    appointment: '{first} expected one last payment in exchange for a file.',
    background:
      'A private investigator kept files on people in the village. These ten were named in his records. After the break-in, several people began paying to keep their secrets out of the papers.',
  },
]
export function invitation(s: Run) {
  return '“Join me for dinner at Rookwood Hall at eight. ' + disputes[s.motive].invitation + '”'
}
export const background = (s: Run) => disputes[s.motive].background

export const labels = ['Leather glove', 'Brass stair key', 'Sealed letter']
// Each pair is a column of evidence.png, ordered top to bottom.
const pairs = [
  ['Blue satin', 'Black wool'],
  ['North stair', 'West stair'],
  ['Rose', 'Thistle'],
]
export const ranks = [
  [
    'Constable',
    0,
    'Guest register',
    'Compare your evidence with the register and cross off guests you can rule out.',
  ],
  ['Inspector', 80, 'Brass lens', 'Use the eye button to spot traces of hidden documents.'],
  ['Chief Inspector', 210, 'Pocket watch', 'The first two witness statements cost no time.'],
  [
    'Superintendent',
    390,
    'Express mode',
    'Take on longer searches and interviews with the same clues as Professional mode.',
  ],
  [
    'Commissioner',
    620,
    'Witness report',
    'The butler gives you an extra search location when you examine the body.',
  ],
] as const
export const modes = ['Standard', 'Professional', 'Express']
// A typical trail (body, two statements, three searches) takes 115, 175 or 210 minutes.
export const costs = [
  { body: 25, search: 20, ask: 15, press: 10, confront: 30 },
  { body: 35, search: 30, ask: 25, press: 15, confront: 40 },
  { body: 45, search: 35, ask: 30, press: 20, confront: 50 },
]
export type TimedAction = keyof (typeof costs)[number]
export const rank = (xp: number) => ranks.filter((r) => xp >= r[1]).length - 1
export type Profile = {
  xp: number
  wins: number
  cases: number
  pages: number[]
  best: number
  streak: number
}
export function rookie(): Profile {
  return { xp: 0, wins: 0, cases: 0, pages: [], best: 0, streak: 0 }
}
export type PreviousCase = {
  killer: number
  victim: number
  motive: number
  // Older completed cases saved only the three fields above.
  method?: number
  scene?: number
  opening?: number
  names?: string[]
  witnesses?: number[]
  recent?: { victims: number[]; scenes: number[]; openings: number[] }
}
export function generate(seed: number, mode: number, level: number, previous?: PreviousCase) {
  // A repeated seed should also reroll the evidence, not just skip excluded guests.
  let n = previous ? seed ^ Math.imul(previous.victim + 1, 0x9e3779b9) : seed
  // Mulberry32 mixes nearby seeds before the first draw (the victim).
  function pick(max: number) {
    n = (n + 0x6d2b79f5) | 0
    let t = Math.imul(n ^ (n >>> 15), 1 | n)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * max)
  }
  function shuffle<T>(values: T[]) {
    const a = [...values]
    for (let i = a.length - 1; i > 0; i--) {
      const j = pick(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const remember = (last: number | undefined, older: number[] | undefined, limit: number) =>
    last === undefined ? [] : [last, ...(older ?? [])].slice(0, limit)
  const recent = {
    victims: remember(previous?.victim, previous?.recent?.victims, 4),
    scenes: remember(previous?.scene, previous?.recent?.scenes, 3),
    openings: remember(previous?.opening, previous?.recent?.openings, 2),
  }
  function draw(values: readonly unknown[], exclude: (number | undefined)[]) {
    const options = values.map((_, i) => i).filter((i) => !exclude.includes(i))
    return options[pick(options.length)]
  }
  const victim = draw(cast, recent.victims)
  const killer = draw(cast, [victim, previous?.killer])
  const order = shuffle(cast.map((_, i) => i).filter((i) => i !== victim))
  const witnesses = shuffle(order.filter((g) => g !== killer && !previous?.witnesses?.includes(g))).slice(
    0,
    2,
  )
  const scene = draw(rooms, recent.scenes)
  const [a, b] = shuffle(rooms.map((_, i) => i).filter((i) => i !== scene))
  const spots = [scene, a, b].map((r) => 4 * r + pick(4))
  const pages = rooms.map((_, r) =>
    shuffle([0, 1, 2, 3].map((i) => r * 4 + i)).find((i) => !spots.includes(i))!,
  )
  // Each pair of observations implicates an innocent too. Only 111 matches all three.
  const masks = shuffle([6, 5, 3, 1, 2, 4, 0, pick(7)])
  const truth = pairs.map((pair) => pair[pick(2)])
  const traits = cast.map((_, g) => {
    const mask = g === killer ? 7 : g === victim ? 0 : masks.pop()!
    return pairs.map((pair, i) => (mask & (1 << i) ? truth[i] : pair.find((v) => v !== truth[i])!))
  })
  return {
    seed,
    mode,
    level,
    order,
    night: startNight(order, seed),
    victim,
    killer,
    scene,
    room: scene,
    spots,
    pages,
    truth,
    traits,
    method: draw(methods, [previous?.method]),
    motive: draw(motives, [previous?.motive]),
    opening: draw(openings, recent.openings),
    recent,
    names: drawNames(
      cast.map((g) => g.pool),
      previous?.names,
      pick,
    ),
    witnesses,
    elapsed: 0,
    body: false,
    coins: 0,
    hinted: [] as number[],
    searched: [] as number[],
    asked: [] as number[],
    beforeReport: [] as number[],
    hosts: [] as number[],
    shown: [] as number[],
    pressed: [] as number[],
    confronted: [] as number[],
    struck: [] as number[],
    visits: [scene],
    butlerNotes: [] as { index?: number; prompt: string; reply: string }[],
    history: {} as Record<number, InterviewAction[]>,
    choice: -1,
  }
}
export type Run = ReturnType<typeof generate>
export function previousCase(s: Run): PreviousCase {
  const { killer, victim, motive, method, scene, opening, recent, names, witnesses } = s
  return { killer, victim, motive, method, scene, opening, recent, names, witnesses }
}
export const evidence = (s: Run) => s.spots.map((p) => s.searched.includes(p))
export const documents = (s: Run) => s.pages.filter((p) => s.searched.includes(p))
export const time = (s: Run, offset = 0) => {
  const elapsed = s.elapsed + offset
  return (Math.floor(elapsed / 60) || 12) + ':' + String(elapsed % 60).padStart(2, '0') + ' AM'
}
export const known = (s: Run, i: number) =>
  i === 0
    ? s.body
    : s.asked.includes(s.witnesses[i - 1]) ||
      !!deathOf(s, s.witnesses[i - 1])?.examined ||
      (s.body && i === 1 && s.level >= 4)
export function price(s: Run, kind: TimedAction | FreeQuestion, id: number) {
  if (kind === 'ask' && s.level >= 2 && s.asked.length < 2) return 0
  if (kind === 'body' && deathOf(s, id)) return 0
  const rates: Partial<Record<TimedAction | FreeQuestion, number>> = costs[s.mode]
  const adjustment = kind === 'search' ? (furnishing(id).searchAdjustment ?? 0) : 0
  const duration = (rates[kind] ?? 0) + adjustment
  // A last action can use the remaining minutes, even on saves made with older rates.
  return Math.min(duration, dawn - s.elapsed)
}
export const guestName = (s: Run, i: number) => s.names?.[i] ?? cast[i].legacyName

// Earlier runs drew the correspondent from the wrong pool. Preserve surnames and
// all valid identities, even when the affected guest has already been interviewed.
export function restoreGuestNames(s: Run) {
  if (!s.names) return
  cast.forEach(({ pool, legacyName }, i) => {
    const [first, last] = guestName(s, i).split(' ')
    const reserved = legacyName.split(' ')[0]
    if (first !== reserved && !givenNames[pool].includes(first)) s.names[i] = reserved + ' ' + last
  })
}

export const openingFor = (s: Run) => openings[s.opening] ?? openings[0]
export function assignment(s: Run) {
  return (
    'Mr Pritchard, the butler, called you to investigate the murder of ' +
    guestName(s, s.victim) +
    ' in the ' +
    rooms[s.scene].name +
    '. You arrive at midnight. The other nine guests have agreed to stay until six.'
  )
}
function aboutVictim(s: Run, line: string) {
  const name = guestName(s, s.victim)
  const [first, surname] = name.split(' ')
  return line.replaceAll('{victim}', name).replaceAll('{first}', first).replaceAll('{surname}', surname)
}
function aboutGuest(s: Run, g: number, line: string) {
  const name = guestName(s, g)
  const [given, last] = name.split(' ')
  return line
    .replaceAll('{guest}', name)
    .replaceAll('{given}', given)
    .replaceAll('{initial}', given[0])
    .replaceAll('{last}', last)
}
function personalEffect(s: Run) {
  const effect = keepsakes[cast[s.victim].id]
  const friend = cast.findIndex((g) => g.id === effect.guest)
  const format = (line: string) => aboutGuest(s, friend, aboutVictim(s, line))
  return {
    friend,
    detail: format(effect.detail),
    question: format(effect.question),
    reply: format(effect.reply),
  }
}
const hidingPlace = (s: Run, p: number) =>
  s.mode ? observations[p][0] : observations[p][2] + ' ' + furnishing(p).name.toLowerCase()
export function lead(s: Run, i: number) {
  if (evidence(s)[i]) return labels[i] + ' found'
  if (known(s, i)) {
    const p = s.spots[i]
    return s.mode
      ? roomOf(p) + ' · Look ' + observations[p][0]
      : 'Search the ' + furnishing(p).name.toLowerCase() + ' · ' + roomOf(p)
  }
  if (!s.body) return 'Examine the body · ' + rooms[s.scene].name
  const g = s.witnesses[i - 1]
  return (deathOf(s, g) ? 'Examine ' : 'Question ') + guestName(s, g) + ' · ' + rooms[locate(s, g)].name
}
export function objective(s: Run) {
  if (s.elapsed >= dawn) return 'Review your notes and make your accusation.'
  if (!s.body) return 'Examine the body · ' + rooms[s.scene].name
  if (s.mode === 0) return 'Who killed ' + guestName(s, s.victim) + '?'
  const missing = evidence(s).indexOf(false)
  if (missing < 0) return 'Open Guests in your journal. Who matches all three clues?'
  return known(s, missing) ? 'Investigate the ' + roomOf(s.spots[missing]) : lead(s, missing)
}
export function interviewNote(s: Run) {
  if (s.mode !== 0 || !s.body || s.elapsed >= dawn) return ''
  const pending = s.witnesses.filter((g) => !s.asked.includes(g))
  const names = pending.filter((g) => !deathOf(s, g)).map((g) => guestName(s, g))
  const lost = pending.filter((g) => deathOf(s, g)?.examined === false).map((g) => guestName(s, g))
  return [
    names.length ? 'Interview ' + names.join(' and ') + '.' : '',
    lost.length ? 'Examine the belongings of ' + lost.join(' and ') + '.' : '',
  ]
    .filter(Boolean)
    .join(' ')
}

const scenes: Record<string, string> = {
  study: 'One hand is still closed around the corner of the hearth rug. A dark line runs across the throat.',
  gallery:
    'The dust on the floor shows two long scuff marks from the heels. A cord has left a fine groove around the neck.',
  conservatory:
    'Water from the fountain has splashed across the face. Beneath the chin you find the mark of a cord.',
  kitchen: 'A floury thumbprint marks the collar. Someone has pulled a thin cord tight around the throat.',
  dining:
    'A broken wine glass lies by the outstretched hand. There are no cuts. A thin red line circles the throat.',
  ballroom: 'A loose length of cord lies in a coil by the shoulder. It fits the mark on the throat.',
  cellar:
    'There’s a streak of barrel dust on the back of the coat. A cord has cut into the skin below the jaw.',
  library: 'A book lies open on the floor, its spine snapped. A narrow bruise circles the neck.',
  suite:
    'Two torn threads of silk cling to the collar. Underneath, you can see the imprint of a twisted cord.',
}

export function laterReport(s: Run, g: number) {
  const d = deathOf(s, g)
  if (!d?.examined) return ''
  const opening = scenes[rooms[d.room].id]
  const i = s.witnesses.indexOf(g)
  if (i === -1 || s.asked.includes(g)) return opening
  return opening + ' You find a statement written for you. “' + testimony(s, g) + '”'
}
export function report(s: Run) {
  const [key, letter] = s.witnesses.map((g) => guestName(s, g))
  const fibres = evidence(s)[0]
    ? 'The threads in the victim’s fist match the glove lining you found.'
    : 'There are threads between the victim’s fingers. You spot a wisp of the same colour ' +
      hidingPlace(s, s.spots[0]) +
      '.'
  const witness =
    s.level >= 4
      ? key +
        ' saw the fleeing guest hide a bundle ' +
        hidingPlace(s, s.spots[1]) +
        ' in the ' +
        roomOf(s.spots[1]) +
        '.'
      : key + ' saw someone run from the ' + rooms[s.scene].name + '.'
  const interviews = interviewNote(s)
  return (
    methods[s.method][1] +
    '\n' +
    openingFor(s).trace +
    ', “' +
    disputes[s.motive].note +
    '”' +
    '\n' +
    fibres +
    '\n' +
    personalEffect(s).detail +
    '\n' +
    'Mr Pritchard took down two reports while waiting for you. ' +
    witness +
    ' ' +
    letter +
    ' spoke to ' +
    guestName(s, s.victim) +
    ' shortly after eleven.' +
    (interviews ? '\n' + interviews : '')
  )
}

type Topic = 'keyLead' | 'noteLead' | 'pageLead'
function topic(s: Run, g: number): Topic {
  if (g === s.witnesses[0]) return 'keyLead'
  if (g === s.witnesses[1]) return 'noteLead'
  return 'pageLead'
}
// A guest can give directions from memory. Discussing the object itself
// requires both their statement and the player's discovery at that spot.
function witnessSpot(s: Run, g: number) {
  const role = topic(s, g)
  return role === 'keyLead' ? s.spots[1] : role === 'noteLead' ? s.spots[2] : s.pages[s.order.indexOf(g)]
}
export function greeting(s: Run, g: number) {
  const hello = aboutGuest(s, g, cast[g].voice.greeting)
  if (topic(s, g) === 'keyLead') {
    const sound = methods[s.method][2]
    return hello + ' I heard ' + sound + ' in the ' + rooms[s.scene].name + '. Then someone came running out.'
  }
  if (topic(s, g) === 'noteLead')
    return (
      hello +
      ' I spoke to ' +
      guestName(s, s.victim) +
      ' just after eleven. Someone had asked to meet in private.'
    )
  return hello
}
export function question(s: Run, g: number) {
  if (topic(s, g) === 'pageLead') return papers[cast[g].id].prompt
  if (!s.body || s.beforeReport?.includes(g))
    return topic(s, g) === 'keyLead'
      ? 'Did you get a look at the person who ran past?'
      : 'What did you see before the meeting?'
  return topic(s, g) === 'keyLead'
    ? 'Who ran out of the ' + rooms[s.scene].name + '?'
    : 'When did you last speak to ' + guestName(s, s.victim) + '?'
}

export function testimony(s: Run, g: number) {
  const id = cast[g].id
  const p = witnessSpot(s, g)
  const line = { keyLead: witnesses[id].flight, noteLead: witnesses[id].meeting, pageLead: papers[id].reply }[
    topic(s, g)
  ]
  return aboutVictim(s, line)
    .replaceAll('{scene}', rooms[s.scene].name)
    .replaceAll('{place}', hidingPlace(s, p) + ' in the ' + roomOf(p))
}

export function showEvidence(s: Run, g: number) {
  if (!s.asked.includes(g) || !s.searched.includes(witnessSpot(s, g))) return
  const id = cast[g].id,
    witness = witnesses[id]
  switch (topic(s, g)) {
    case 'keyLead':
      return { prompt: witness.keyQuestion, reply: witness.keyAnswer }
    case 'noteLead':
      return {
        prompt: aboutVictim(s, witness.letterQuestion),
        reply: aboutVictim(s, witness.letterAnswer + ' ' + disputes[s.motive].appointment),
      }
    case 'pageLead':
      return { prompt: papers[id].show, reply: papers[id].answer }
  }
}

export function canFollowUp(s: Run, g: number) {
  return !!s.hosts?.includes(g)
}

function canConfront(s: Run, g: number) {
  return evidence(s).every(Boolean) && (pastTurns(s, g).includes('register') || s.confronted.includes(g))
}

// Older saves stored which questions were asked but not their order.
function pastTurns(s: Run, g: number): InterviewAction[] {
  if (s.history?.[g]) return s.history[g]
  const previous: InterviewAction[] = []
  if (s.asked.includes(g)) previous.push('ask')
  if (s.shown?.includes(g)) previous.push('show')
  if (s.hosts?.includes(g) || s.pressed.includes(g)) previous.push('host')
  if (s.pressed.includes(g)) previous.push('press')
  if (s.confronted.includes(g)) previous.push('confront')
  return previous
}

function remember(s: Run, g: number, action: InterviewAction) {
  const previous = pastTurns(s, g)
  s.history ??= {}
  s.history[g] = [...previous, action]
}

export function investigateFree(s: Run, kind: FreeQuestion, g: number) {
  if (s.elapsed >= dawn || locate(s, g) !== s.room || deathOf(s, g) || pastTurns(s, g).includes(kind))
    return false
  if (!conversation(s, g).choices.some((t) => t.action === kind)) return false
  remember(s, g, kind)
  if (kind === 'host') (s.hosts ??= []).push(g)
  if (kind === 'show') (s.shown ??= []).push(g)
  return true
}

export function exhibit(s: Run, i: number) {
  const value = s.truth[i]
  return {
    name: labels[i],
    detail: value + [' lining', '', ' seal'][i],
    column: i,
    row: pairs[i].indexOf(value),
  }
}
export function finding(s: Run, p: number) {
  const i = s.spots.indexOf(p)
  const [lining, key, seal] = s.truth.map((t) => t.toLowerCase())
  if (i === 0) {
    const match = s.body
      ? 'The loose threads match the ones in ' + guestName(s, s.victim) + '’s fist.'
      : 'A few long threads still cling to the seam.'
    return (
      'This black leather glove resembles those borrowed by the guests. Its torn cuff exposes the ' +
      lining +
      ' lining. ' +
      match
    )
  }
  if (i === 1) {
    const link = evidence(s)[0]
      ? 'The torn leather fits the glove from the ' + rooms[s.scene].name + '.'
      : 'The leather looks like part of a black glove.'
    return (
      'The brass is stamped “' +
      s.truth[1][0] +
      '” for the ' +
      key +
      '. The two stair gates lead to private writing rooms. A strip of black leather is wound round the key. ' +
      link +
      ' A fleck of red wax clings to the teeth.'
    )
  }
  if (i === 2)
    return (
      'This is a second message, addressed only to ' +
      guestName(s, s.victim) +
      '. The flap has been slit open beside the seal. A ' +
      seal +
      ' is pressed into the red wax. A piece is missing from the rim. ' +
      (evidence(s)[1] ? 'The chip of wax on the stair key fits the break exactly. ' : '') +
      '“Meet me alone in the ' +
      rooms[s.scene].name +
      ' at a quarter past eleven. ' +
      motives[s.motive][2] +
      '”'
    )
  if (s.pages.includes(p)) return rooms[Math.floor(p / 4)].secret
  return observations[p][1]
}

function challenge(s: Run) {
  const [lining, stair, seal] = s.truth.map((x) => x.toLowerCase())
  return (
    'The torn glove has a ' +
    lining +
    ' lining. The key opens the ' +
    stair +
    '. The writer used a ' +
    seal +
    ' stamp. Did you arrange that meeting?'
  )
}

export function reconstruction(s: Run) {
  const [lining, stair, seal] = s.truth.map((t) => t.toLowerCase())
  return aboutVictim(
    s,
    '{first} tore the attacker’s glove, pulling out strands of ' +
      lining +
      '. The missing strip of leather was wrapped around a key to the ' +
      stair +
      '. Wax on that key came from the ' +
      seal +
      ' seal on the letter arranging the private meeting. Only ' +
      guestName(s, s.killer) +
      ' signed for all three.',
  )
}

export function confrontation(s: Run, g: number) {
  const guest = cast[g]
  if (g === s.killer) return aboutVictim(s, 'Yes. I killed {victim}. ' + guest.voice.stories[s.motive][3])
  const i = s.traits[g].findIndex((trait, j) => trait !== s.truth[j])
  const [lining, key, seal] = s.traits[g].map((t) => t.toLowerCase())
  const objection = [
    'My gloves were lined with ' + lining + '.',
    'My key opens the ' + key + '.',
    'My seal leaves a ' + seal + ' in the wax.',
  ][i]
  return guest.voice.denial + ' ' + objection
}

function account(s: Run) {
  const act = methods[s.method][3]
  const deaths = s.night?.deaths ?? []
  const later =
    deaths.length === 1
      ? ' I thought ' + guestName(s, deaths[0].guest) + ' had seen me. That’s why I killed again.'
      : deaths.length
        ? '  I killed the others because I thought they’d seen me.'
        : ''
  return aboutVictim(
    s,
    act +
      ' {first} tore my glove trying to hold on to me. I hid it in the room. My key still had wax on it from prising the stamp loose. I wrapped it in the torn cuff and hid it on my way out.' +
      later +
      ' ' +
      cast[s.killer].voice.aftermath,
  )
}

export type Exchange = { action: InterviewAction; prompt: string; reply: string }

// Both the interview and the journal use these lines. New evidence can add
// choices, but it must never rewrite a question that was already asked.
export function conversation(s: Run, g: number) {
  const v = cast[g].voice,
    order = pastTurns(s, g)
  const [answer, followUp, detail] = v.stories[s.motive]
  const turns: Exchange[] = [
    { action: 'ask', prompt: question(s, g), reply: testimony(s, g) },
    { action: 'host', prompt: v.opener, reply: aboutVictim(s, answer) },
  ]
  const effect = personalEffect(s)
  if (s.body && effect.friend === g)
    turns.unshift({ action: 'keepsake', prompt: effect.question, reply: effect.reply })
  const exhibit = showEvidence(s, g)
  if (exhibit) turns.push({ action: 'show', ...exhibit })
  if (canFollowUp(s, g) || order.includes('press'))
    turns.push({
      action: 'press',
      prompt: aboutVictim(s, followUp),
      reply: aboutVictim(s, detail),
    })
  if ((evidence(s).every(Boolean) && !s.confronted.includes(g)) || order.includes('register'))
    turns.unshift({
      action: 'register',
      prompt: 'Did you keep the gloves, key and stamp you signed for?',
      reply: v.register,
    })
  if (canConfront(s, g)) turns.push({ action: 'confront', prompt: challenge(s), reply: confrontation(s, g) })
  const confessed = s.killer === g && s.confronted.includes(g)
  if (confessed)
    turns.push({
      action: 'account',
      prompt: 'What happened when you met in the ' + rooms[s.scene].name + '?',
      reply: account(s),
    })
  const past = order.map((key) => turns.find((t) => t.action === key)).filter((t): t is Exchange => !!t)
  const choices = turns.filter(
    (t) =>
      !deathOf(s, g) &&
      s.elapsed < dawn &&
      !order.includes(t.action) &&
      (!confessed || t.action === 'account'),
  )
  return { past, choices }
}

export function investigate(s: Run, kind: TimedAction, id: number) {
  if (kind === 'body') {
    const d = deathOf(s, id)
    if (d) {
      if (d.examined || d.room !== s.room) return false
      d.examined = true
      return true
    }
  }
  if (s.elapsed >= dawn) return false
  const cost = price(s, kind, id)
  if (kind === 'body') {
    if (id !== s.victim || s.body || s.room !== s.scene) return false
    s.body = true
  } else {
    if (kind === 'search' ? Math.floor(id / 4) !== s.room : locate(s, id) !== s.room || deathOf(s, id))
      return false
    const seen = { search: s.searched, ask: s.asked, press: s.pressed, confront: s.confronted }[kind]
    if (seen.includes(id)) return false
    if (kind !== 'search') {
      if (id === s.killer && s.confronted.includes(id)) return false
      if (!conversation(s, id).choices.some((t) => t.action === kind)) return false
      remember(s, id, kind)
    }
    if (kind === 'ask' && !s.body) (s.beforeReport ??= []).push(id)
    seen.push(id)
    const roll = Math.abs(Math.sin(s.seed * 12.9898 + id * 78.233 + (kind === 'ask' ? 37 : 0)) * 43758.5453) % 1
    if ((kind === 'search' || kind === 'ask') && roll < (kind === 'search' ? 0.5 : 0.35)) s.coins = (s.coins ?? 0) + 1
  }
  if (cost) advanceNight(s, cost, kind === 'search' || kind === 'body' ? undefined : id)
  return true
}
export function resolve(
  s: Run,
  profile: Profile,
  accused: number,
  weapon: number,
  reason: number,
  publish: boolean,
) {
  const correct = accused === s.killer && weapon === s.method && reason === s.motive
  const facts = evidence(s).filter(Boolean).length
  const pages = documents(s).map((p) => Math.floor(p / 4))
  const archive = publish && pages.length >= 3
  const confession = s.confronted.includes(s.killer) && facts === 3
  const reward =
    facts * 15 +
    pages.length * 8 +
    (correct ? 60 + s.mode * 30 + Math.floor((dawn - s.elapsed) / 10) : 0) +
    (archive ? 25 : 0) +
    (confession ? 15 : 0) +
    (s.body ? 5 : 0)
  const next: Profile = {
    xp: profile.xp + reward,
    cases: profile.cases + 1,
    wins: profile.wins + Number(correct),
    best: Math.max(profile.best, reward),
    streak: correct ? profile.streak + 1 : 0,
    pages: [...new Set([...profile.pages, ...pages])],
  }
  return { next, reward, correct, archive, confession }
}
