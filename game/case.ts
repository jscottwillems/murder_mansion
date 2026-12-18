import { observations } from './observations.ts'
import { rooms, furnishing, roomOf } from './house.ts'
import { voices } from './voices.ts'
import { keepsakes } from './keepsakes.ts'
import { papers } from './papers.ts'
import { witnesses } from './witnesses.ts'

export type FreeQuestion = 'host' | 'show' | 'account' | 'keepsake' | 'register'
export type InterviewAction = FreeQuestion | 'ask' | 'press' | 'confront'

function guest(id: keyof typeof voices, name: string, role: string, gait: number) {
  return { id, name, role, gait, voice: voices[id] }
}
// Order is part of the saved case format.
export const cast = [
  guest('accountant', 'Otis Bell', 'Estate accountant', 0.84),
  guest('antiquarian', 'Felix Crow', 'Antiques dealer', 0.73),
  guest('chauffeur', 'Jack Vale', 'Chauffeur', 1.23),
  guest('columnist', 'Iris West', 'Society columnist', 1.05),
  guest('correspondent', 'Ruth Hart', 'Foreign correspondent', 1.12),
  guest('curator', 'Ada Finch', 'Botanical curator', 0.91),
  guest('debutante', 'Clara Wynn', 'Debutante', 1.32),
  guest('magician', 'Silas Pike', 'Stage magician', 1.18),
  guest('surgeon', 'Edwin Moss', 'Retired surgeon', 0.67),
  guest('vocalist', 'Viola Reed', 'Singer', 0.98),
]

export const methods = [
  [
    'Letter opener',
    'There’s a narrow stab wound below the ribs. A silver blade lies under the body. A scrap of envelope is still caught between the blade and its ivory handle.',
  ],
  [
    'Bell cord',
    'A deep red groove runs round the neck. The braid left its pattern in the skin. A length of matching cord lies nearby, with a brass pull at one end.',
  ],
  [
    'Poisoned port',
    'A wine glass has tipped over by the victim’s hand. White crystals cling to the bowl. The other glasses from the same bottle of port are clear.',
  ],
] as const
export const motives = [
  [
    'Silence a witness',
    'The victim was due to give evidence against the killer in court on Monday.',
    'Withdraw your statement. If the jury hears what you saw that night, I’ll go to prison. I won’t let you get as far as the witness box.',
  ],
  [
    'Collect a debt',
    'The victim had £500 in cash but refused to repay a loan. The killer took the money from the body.',
    'I saw you count out five hundred pounds at the card table. You told me you couldn’t spare a penny. Pay back what you borrowed in March or I’ll take it off you myself.',
  ],
  [
    'Protect a child',
    'The victim planned to tell a newspaper where a nine-year-old girl was hiding from her father. The killer wanted to keep her safe.',
    'She’s only nine. You know what her father will do if he finds her. Tell that newspaper where she lives and I’ll kill you.',
  ],
] as const
export const labels = ['Glove lining', 'Stair key', 'Wax seal']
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
  [
    'Chief Inspector',
    210,
    'Pocket watch',
    'Your first question to each of the first two guests costs no time.',
  ],
  [
    'Superintendent',
    390,
    'Express mode',
    'Solve a case in ten actions, with the same clues as Professional mode.',
  ],
  [
    'Commissioner',
    620,
    'Witness report',
    'The steward gives you an extra search location when you examine the body.',
  ],
] as const
export const modes = ['Standard', 'Professional', 'Express']
export const minutes = [20, 30, 36]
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
export function generate(seed: number, mode: number, level: number) {
  let n = seed
  function pick(max: number) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return Math.floor((n / 4294967296) * max)
  }
  function shuffle<T>(values: T[]) {
    const a = [...values]
    for (let i = a.length - 1; i > 0; i--) {
      const j = pick(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const order = shuffle(cast.map((_, i) => i))
  const victim = order.pop()!
  const [killer, first, second] = shuffle(order)
  const [scene, a, b] = shuffle(rooms.map((_, i) => i))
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
    victim,
    killer,
    scene,
    room: scene,
    spots,
    pages,
    truth,
    traits,
    method: pick(3),
    motive: pick(3),
    witnesses: [first, second],
    elapsed: 0,
    body: false,
    searched: [] as number[],
    asked: [] as number[],
    beforeReport: [] as number[],
    hosts: [] as number[],
    shown: [] as number[],
    pressed: [] as number[],
    confronted: [] as number[],
    struck: [] as number[],
    visits: [scene],
    history: {} as Record<number, InterviewAction[]>,
    choice: -1,
  }
}
export type Run = ReturnType<typeof generate>
export const evidence = (s: Run) => s.spots.map((p) => s.searched.includes(p))
export const documents = (s: Run) => s.pages.filter((p) => s.searched.includes(p))
export const present = (s: Run, r: number) => s.order[(r + Math.floor(s.elapsed / 120) * 2) % 9]
export const locate = (s: Run, g: number) => rooms.findIndex((_, i) => present(s, i) === g)
export const time = (s: Run, offset = 0) => {
  const elapsed = s.elapsed + offset
  return (Math.floor(elapsed / 60) || 12) + ':' + String(elapsed % 60).padStart(2, '0') + ' AM'
}
export const known = (s: Run, i: number) =>
  i === 0 ? s.body : s.asked.includes(s.witnesses[i - 1]) || (s.body && i === 1 && s.level >= 4)
export const price = (s: Run, talk = false) =>
  talk && s.level >= 2 && s.asked.length < 2 ? 0 : minutes[s.mode]
export const guestName = (i: number) => cast[i].name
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
  return 'Question ' + guestName(g) + ' · ' + rooms[locate(s, g)].name
}
export function objective(s: Run) {
  if (s.elapsed >= 360) return 'Review your notes and make your accusation.'
  if (!s.body) return 'Examine the body · ' + rooms[s.scene].name
  if (s.mode === 0) return 'Who killed ' + guestName(s.victim) + '?'
  const missing = evidence(s).indexOf(false)
  if (missing < 0) return 'Open Guests in your journal. Who matches all three clues?'
  return known(s, missing) ? 'Investigate the ' + roomOf(s.spots[missing]) : lead(s, missing)
}
export function interviewNote(s: Run) {
  if (s.mode !== 0 || !s.body || s.elapsed >= 360) return ''
  const names = s.witnesses.filter((g) => !s.asked.includes(g)).map(guestName)
  return names.length ? 'Interview ' + names.join(' and ') + '.' : ''
}
export function report(s: Run) {
  const [key, letter] = s.witnesses.map(guestName)
  const fibres = evidence(s)[0]
    ? 'The threads in the victim’s fist match the glove lining you found.'
    : 'There are threads between the victim’s fingers. You spot a wisp of the same colour ' +
      hidingPlace(s, s.spots[0]) +
      '.'
  const witness =
    s.level >= 4
      ? key +
        ' told the steward that the fleeing guest hid something ' +
        hidingPlace(s, s.spots[1]) +
        ' in the ' +
        roomOf(s.spots[1]) +
        '.'
      : key + ' saw someone run from the room.'
  const interviews = interviewNote(s)
  return (
    methods[s.method][1] +
    '\n' +
    fibres +
    '\n' +
    keepsakes[cast[s.victim].id].detail +
    '\n' +
    witness +
    ' ' +
    letter +
    ' spoke to ' +
    guestName(s.victim) +
    ' earlier in the evening.' +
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
export function question(s: Run, g: number) {
  if (topic(s, g) === 'pageLead') return papers[cast[g].id].prompt
  if (!s.body || s.beforeReport?.includes(g)) return 'What do you remember about the game tonight?'
  return topic(s, g) === 'keyLead'
    ? 'What did you see outside the ' + rooms[s.scene].name + '?'
    : 'When did you last speak to ' + guestName(s.victim) + '?'
}

export function testimony(s: Run, g: number) {
  const id = cast[g].id
  const p = witnessSpot(s, g)
  const line = { keyLead: witnesses[id].flight, noteLead: witnesses[id].meeting, pageLead: papers[id].reply }[
    topic(s, g)
  ]
  const firstWard = s.asked.find((i) => topic(s, i) === 'pageLead')
  const introduce = topic(s, g) === 'pageLead' && (firstWard === undefined || g === firstWard)
  return (introduce ? line.replace('Miss Ward', 'Miss Ward, the village schoolmistress,') : line)
    .replaceAll('{victim}', guestName(s.victim))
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
        prompt: witness.letterQuestion.replace('{victim}', guestName(s.victim)),
        reply: witness.letterAnswer,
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
  if (s.elapsed >= 360 || present(s, s.room) !== g || pastTurns(s, g).includes(kind)) return false
  if (!conversation(s, g).choices.some((t) => t.action === kind)) return false
  remember(s, g, kind)
  if (kind === 'host') (s.hosts ??= []).push(g)
  if (kind === 'show') (s.shown ??= []).push(g)
  return true
}

export const evidenceArt = (s: Run) => [
  s.truth[0] === 'Black wool' ? 'black-wool' : 'ink-fiber',
  'metal-polish',
  'torn-note',
]
export function finding(s: Run, p: number) {
  const i = s.spots.indexOf(p)
  const [lining, key, seal] = s.truth.map((t) => t.toLowerCase())
  if (i === 0) {
    const match = s.body
      ? 'The ragged edge fits the threads in ' + guestName(s.victim) + '’s fist.'
      : 'A piece of the lining is missing.'
    return (
      'A black leather glove from the party game. The players wore them to conceal their rings. A strip of ' +
      lining +
      ' hangs from the cuff. ' +
      match
    )
  }
  if (i === 1) {
    const link = evidence(s)[0]
      ? 'The torn leather fits the glove from the ' + rooms[s.scene].name + '.'
      : 'The leather looks like part of a black glove.'
    return (
      'A brass key to the ' +
      key +
      ', wrapped in a strip of leather. ' +
      link +
      ' The players used these keys to move unseen between floors. Red wax has set between two teeth.'
    )
  }
  if (i === 2)
    return (
      'A letter addressed to ' +
      guestName(s.victim) +
      '. A row of small indentations runs along the edge of the wax seal, beside a ' +
      seal +
      '. ' +
      (evidence(s)[1]
        ? 'The ridges match the teeth of the stair key. A chip of wax on the key fits the break exactly. '
        : '') +
      'Below an invitation to meet alone before midnight, the writer adds, “' +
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
    '. The seal on the threat is a ' +
    seal +
    '. Do all three match your entry?'
  )
}

export function confrontation(s: Run, g: number) {
  const guest = cast[g]
  if (g === s.killer)
    return (
      guest.voice.admission.replace('{victim}', guestName(s.victim)) +
      ' ' +
      guest.voice.reasons[s.motive].replaceAll('{first}', guestName(s.victim).split(' ')[0])
    )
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
  const act = [
    'I brought the silver letter opener from the writing table. I drove it in just below the ribs.',
    'I cut down a bell cord before we met. I came up behind them and pulled it tight. I kept pulling even after they fell.',
    'I put poison in one of the two glasses of port. For a moment I couldn’t remember which was mine. Then I saw the powder on the rim.',
  ][s.method]
  return act + ' ' + cast[s.killer].voice.aftermath
}

export type Exchange = { action: InterviewAction; prompt: string; reply: string }

// Both the interview and the journal use these lines. New evidence can add
// choices, but it must never rewrite a question that was already asked.
export function conversation(s: Run, g: number) {
  const v = cast[g].voice,
    order = pastTurns(s, g)
  const turns: Exchange[] = [
    { action: 'ask', prompt: question(s, g), reply: testimony(s, g) },
    { action: 'host', prompt: v.opener, reply: v.host },
  ]
  const effect = keepsakes[cast[s.victim].id]
  if (s.body && effect.guest === cast[g].id)
    turns.unshift({ action: 'keepsake', prompt: effect.question, reply: effect.reply })
  const exhibit = showEvidence(s, g)
  if (exhibit) turns.push({ action: 'show', ...exhibit })
  if (canFollowUp(s, g) || order.includes('press'))
    turns.push({ action: 'press', prompt: v.followUp, reply: v.secret })
  if ((evidence(s).every(Boolean) && !s.confronted.includes(g)) || order.includes('register'))
    turns.unshift({
      action: 'register',
      prompt: 'Did you sign for your own packet at the door?',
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
    (t) => s.elapsed < 360 && !order.includes(t.action) && (!confessed || t.action === 'account'),
  )
  return { past, choices }
}

export function investigate(s: Run, kind: 'body' | 'search' | 'ask' | 'press' | 'confront', id: number) {
  if (s.elapsed >= 360) return false
  const cost = price(s, kind === 'ask')
  if (kind === 'body') {
    if (s.body || s.room !== s.scene) return false
    s.body = true
  } else {
    if (kind === 'search' ? Math.floor(id / 4) !== s.room : present(s, s.room) !== id) return false
    const seen = { search: s.searched, ask: s.asked, press: s.pressed, confront: s.confronted }[kind]
    if (seen.includes(id)) return false
    if (kind !== 'search') {
      if (id === s.killer && s.confronted.includes(id)) return false
      if (!conversation(s, id).choices.some((t) => t.action === kind)) return false
      remember(s, id, kind)
    }
    if (kind === 'ask' && !s.body) (s.beforeReport ??= []).push(id)
    seen.push(id)
  }
  s.elapsed += cost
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
    (correct ? 60 + s.mode * 30 + Math.floor((360 - s.elapsed) / 10) : 0) +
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
