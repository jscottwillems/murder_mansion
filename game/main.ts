import '@fontsource/cinzel-decorative/latin-700.css'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/source-sans-3/latin-400.css'
import '@fontsource/source-sans-3/latin-600.css'
import './style.css'
import {
  createElement,
  BookOpen,
  Map as MapIcon,
  Scale,
  Settings,
  Volume2,
  VolumeX,
  X,
  ArrowRight,
  KeyRound,
  Fingerprint,
  Search,
  Clock,
  MessageCircle,
  Check,
  Lock,
  Eye,
  Feather,
  Award,
  CircleHelp,
  Archive,
  Moon,
  Diamond,
  Crosshair,
  Pause,
  Skull,
  FileText,
  MapPin,
  Play,
} from 'lucide'
import { rooms, furnishing, roomOf } from './house.ts'
import {
  cast,
  conversation,
  type Exchange,
  type InterviewAction,
  investigateFree,
  labels,
  rank,
  ranks,
  modes,
  minutes,
  generate,
  rookie,
  documents,
  evidence,
  known,
  lead,
  objective,
  evidenceArt,
  report,
  finding,
  methods,
  motives,
  resolve,
  locate,
  present,
  time,
  investigate,
  price,
  type Run,
  type Profile,
} from './case.ts'
import { Sound, type Preferences } from './audio.ts'
import { changeScene, travelling } from './curtain.ts'
import { Stage, prepare, warm, type Target } from './stage.ts'

const icons = {
  BookOpen,
  MapIcon,
  Scale,
  Settings,
  Volume2,
  VolumeX,
  X,
  ArrowRight,
  KeyRound,
  Fingerprint,
  Search,
  Clock,
  MessageCircle,
  Check,
  Lock,
  Eye,
  Feather,
  Award,
  CircleHelp,
  Archive,
  Moon,
  Diamond,
  Crosshair,
  Pause,
  Skull,
  FileText,
  MapPin,
  Play,
}
type Icon = keyof typeof icons
const icon = (id: Icon) => createElement(icons[id]).outerHTML
const button = (key: string, label: string, id?: Icon, css = '') =>
  `<button data-key="${key}" class="${css}">${id ? icon(id) : ''}${label}</button>`
const small = (key: string, label: string, id: Icon) =>
  `<button title="${label}" aria-label="${label}" class="small" data-key="${key}">${icon(id)}</button>`
const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
// CSS variables containing relative URLs resolve against the built stylesheet.
const portraitRoot = new URL('./assets/portraits/', document.baseURI).pathname
const portrait = (g: number, expression = 0) =>
  `<span class="portrait" aria-hidden="true" style="--face:url('${portraitRoot}${cast[g].id}.webp');--expression:${(expression * 100) / 3}%"></span>`
const frame = '<div class="border" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'
const emblems: Record<string, Icon> = {
  setup: 'KeyRound',
  career: 'Award',
  help: 'BookOpen',
  settings: 'Settings',
  pause: 'Pause',
  map: 'MapIcon',
  body: 'Skull',
  search: 'Search',
  talk: 'MessageCircle',
  journal: 'Feather',
  accuse: 'Scale',
  result: 'Scale',
  archive: 'Archive',
}
const app = get('app')
const storageKey = 'rookwood.1'
const practice = new URLSearchParams(location.search).has('practice')
type Save = { career: Profile; active?: Run; prefs: Preferences }
let data: Save = {
  career: rookie(),
  prefs: {
    music: 30,
    effects: 65,
    mute: false,
    motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  },
}
let saved = true
try {
  const raw = localStorage.getItem(storageKey)
  if (raw && !practice) {
    const loaded: Save = JSON.parse(raw)
    if (loaded.career && loaded.prefs && Array.isArray(loaded.career.pages)) data = loaded
  }
} catch {
  saved = false
}
function save() {
  if (practice) return
  try {
    localStorage.setItem(storageKey, JSON.stringify(data))
  } catch {
    saved = false
  }
}
const prefs = data.prefs
const sound = new Sound(prefs)
let s: Run,
  mode = 0,
  playing = false,
  panel = '',
  back = '',
  tab = 0
let suspect = -1,
  weapon = -1,
  reason = -1,
  publish = false
app.innerHTML = `<div id="home"><div class="rain"></div>${frame}<section id="menu"></section></div>
<section id="play" hidden><header id="hud"></header><div id="space"><div id="stage">
<canvas id="scene" width="1650" height="900" aria-label="Rookwood Hall"></canvas><div id="pins"></div>
</div></div><footer id="bar"></footer></section><div id="veil" hidden></div><div id="toast" role="status"></div>`
const canvas = get<HTMLCanvasElement>('scene')
const stage = new Stage(canvas, sound, select)
const veil = get('veil')
let timer = 0
function toast(line: string) {
  get('toast').textContent = line
  clearTimeout(timer)
  timer = window.setTimeout(() => (get('toast').textContent = ''), 3500)
}
function home() {
  playing = false
  stage.cancel()
  get('play').hidden = true
  get('home').hidden = false
  get('menu').innerHTML = `
  <div class="monogram" aria-hidden="true"></div>
  <h1><span>Murder</span> <b>Mansion</b></h1>
  <div class="subtitle">The Rookwood Ball</div>
  <nav>
  ${data.active ? button('resume', 'Continue case', 'Play', 'primary') : ''}
  ${button('setup', 'New case', 'Search', data.active ? '' : 'primary')}
  ${button('career', 'Career', 'Award')}
  ${button('help', 'How to play', 'BookOpen')}
  ${button('settings', 'Settings', 'Settings')}
  </nav>
  <div class="signature">${icon('Diamond')} England &nbsp; · &nbsp; Autumn 1931 ${icon('Diamond')}</div>`
  close()
  if (!saved) toast('This browser can’t save your progress.')
}
function show(key: string, kicker: string, title: string, body: string, style = '', returnTo = '') {
  stage.cancel()
  panel = key
  back = returnTo
  veil.hidden = false
  veil.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${title}" class="panel ${style}" data-panel="${key}">
  ${frame}${key === 'result' ? '' : small('close', 'Close', 'X')}
  <div class="modal"><div class="kicker">${kicker}</div><h2>${title}</h2>
  <div class="rule" aria-hidden="true">${icon(emblems[key])}</div>${body}</div></section>`
  get('home').inert = get('play').inert = true
  veil.querySelector('button')?.focus({ preventScroll: true })
}
function close() {
  panel = back = ''
  veil.hidden = true
  veil.innerHTML = ''
  get('home').inert = get('play').inert = false
  if (playing) refresh()
}
function dismiss() {
  if (panel === 'result') home()
  else if (back === 'career') career()
  else if (back === 'pause') pause()
  else if (back === 'journal') journal()
  else close()
}
const briefing =
  'Sir Edgar Rooke, the owner of Rookwood Hall, hired you to guard him at tonight’s masked ball. You were at his side while ten guests played a game in the private wing. Only the ten players had access.'
function setup() {
  show(
    'setup',
    'Rookwood Hall · Midnight',
    'Nine suspects',
    `
    <p>${briefing}</p><p>Each player had to deliver an unsigned message without being recognised. When the steward opened the doors at midnight, one player was dead. Find the killer among the other nine before the flooded bridge reopens at six.</p>
    <div class="row modes">${modes.map((m, i) => (i === 2 && rank(data.career.xp) < 3 ? '' : button('mode:' + i, m, undefined, i === mode ? 'chosen' : ''))).join('')}</div>
    <p class="mode-info"><strong>${icon('Clock')} ${360 / minutes[mode]} actions · ${minutes[mode]} minutes each</strong>${mode ? 'Use witness descriptions to find hiding places. Compare the clues with the guest register yourself.' : 'The scene report names the guests to interview. Choose where to search and compare the evidence yourself.'}</p>
    ${data.active ? '<p class="warn">A new case replaces your unfinished one. You keep your rank, XP and collected pages.</p>' : ''}
    ${button('begin', data.active ? 'Replace saved case' : 'Enter the mansion', 'KeyRound', 'primary')}`,
  )
}
function career() {
  const p = data.career,
    l = rank(p.xp)
  show(
    'career',
    ranks[l][0] + '  ·  ' + p.xp + ' XP',
    'Detective career',
    `
    <div class="stats">${[
      [p.wins + '/' + p.cases, 'Cases solved'],
      [p.streak, 'Win streak'],
      [p.best, 'Best case XP'],
      [p.pages.length + '/9', 'Documents collected'],
    ]
      .map(([n, t]) => `<div><b>${n}</b>${t}</div>`)
      .join('')}</div>
    <p class="muted">Finish a case to keep the XP you earn from clues and pages. Solving it quickly earns a bonus. Promotions carry over to future cases.</p>
    ${ranks[l + 1] ? `<div class="promotion"><progress aria-label="Progress to next rank" value="${p.xp - ranks[l][1]}" max="${ranks[l + 1][1] - ranks[l][1]}"></progress>${ranks[l + 1][1] - p.xp} XP to ${ranks[l + 1][0]}</div>` : ''}
    ${ranks.map(([title, xp, item, detail], i) => `<div class="entry ${i === l ? 'current' : ''} ${i <= l ? 'gold' : ''}">${icon(i <= l ? 'Award' : 'Lock')}<div><strong>${title} · ${xp} XP</strong><br>${item} — ${detail}</div></div>`).join('')}
    ${p.pages.length ? button('archive', 'Read the Blue Case', 'Archive') : ''}`,
    'wide',
    playing ? 'pause' : '',
  )
}
function help() {
  show(
    'help',
    'Find the killer, weapon and motive',
    'How to play',
    `
    <div class="entry">${icon('Search')}<div><strong>Examine the body.</strong> Click the skull to learn how the victim died and whom to question. Click a guest to talk or a magnifying glass to search a furnishing. You can also walk with WASD or the arrow keys and press E to interact.</div></div>
    <div class="entry">${icon('Clock')}<div><strong>Follow the leads.</strong> Open the map with M and choose a room. Guests move at 2 and 4 am. A search or question costs one action unless marked free. Travel and reviewing notes take no time. After a search, you can show what you found to the witness who sent you there.</div></div>
    <div class="entry">${icon('BookOpen')}<div><strong>Compare the clues.</strong> Press J and open Guests. The steward recorded what each guest received for the party game. Compare his register with the three clues you find. Click a name to cross it off.</div></div>
    <div class="entry">${icon('Scale')}<div><strong>Make one accusation.</strong> The body reveals the weapon. Look for evidence of why someone wanted the victim dead. At 6 am the search ends. You can still review your journal and accuse.</div></div>
    <div class="entry">${icon('FileText')}<div><strong>Optional investigation.</strong> Some guests came to the ball on an errand. If you uncover three documents in one night, you can decide whether to take them to the press.</div></div>
    ${button('close', playing ? 'Back to pause menu' : 'Back to menu', 'ArrowRight', 'primary')}`,
    'wide',
    playing ? 'pause' : '',
  )
}
function settings() {
  show(
    'settings',
    'Sound and motion',
    'Settings',
    `
    ${(['music', 'effects'] as const).map((k) => `<label>${k === 'music' ? 'Music' : 'Ambience & effects'}<input aria-label="${k}" data-volume="${k}" type="range" min="0" max="100" value="${prefs[k]}" style="--level:${prefs[k]}%"><output>${prefs[k]}%</output></label>`).join('')}
    <div class="row">${button('mute', prefs.mute ? 'Unmute' : 'Mute', prefs.mute ? 'VolumeX' : 'Volume2')}${button('motion', prefs.motion ? 'Reduce motion' : 'Restore motion', 'Eye')}</div>
    <p class="muted">${practice ? 'Practice mode leaves your saved case and career unchanged.' : saved ? 'This browser saves your case and career automatically.' : 'This browser can’t save your progress.'}</p>${button('close', 'Done', 'Check', 'primary')}`,
    '',
    playing ? 'pause' : '',
  )
}
function pause() {
  show(
    'pause',
    rooms[s.room].name + ' · ' + time(s),
    'Case paused',
    `<nav>
    ${button('close', 'Resume', 'Play', 'primary')}${button('career', 'Career', 'Award')}
    ${button('settings', 'Settings', 'Settings')}${button('help', 'How to play', 'BookOpen')}
    ${button('home', practice || !saved ? 'Main menu' : 'Save & return to menu', 'Feather')}</nav>`,
  )
}
function transition(next: Run, i: number, swap: () => void) {
  stage.cancel()
  void changeScene(
    rooms[i].name,
    prefs.motion,
    () => prepare(next, i),
    () => {
      swap()
      stage.draw(s, 0, false, prefs.motion)
    },
    () => sound.rustle(),
  ).then(() => warm(next))
}
function start(resume = false) {
  const next = resume
    ? data.active!
    : generate(crypto.getRandomValues(new Uint32Array(1))[0], mode, rank(data.career.xp))
  transition(next, next.room, () => enter(next))
}
function enter(next: Run) {
  s = next
  playing = true
  tab = 0
  suspect = weapon = reason = -1
  publish = false
  data.active = s
  save()
  get('play').hidden = false
  get('home').hidden = true
  close()
  sound.cue('door')
}
function timeCost(minutes: number, verb?: string) {
  const dial = `<b class="dial" aria-hidden="true" style="--start:${(s.elapsed % 60) * 6}deg;--sweep:${minutes * 6}deg"></b>`
  const label = verb ? `${minutes} min to ${verb}` : `Takes ${minutes} min`
  return `<small class="time-cost">${dial}${label}${verb ? '' : `<em>Ends ${time(s, minutes)}</em>`}</small>`
}
function pin(m: Target, i: number) {
  const verb = { body: 'examine', search: 'search', ask: 'question' }[m.kind]
  const cost = price(s, m.kind === 'ask')
  const detail = m.done
    ? ''
    : s.elapsed === 360
      ? '<small>Dawn</small>'
      : cost
        ? timeCost(cost, verb)
        : '<small>First question free</small>'
  const symbol = m.done
    ? 'Check'
    : m.kind === 'ask'
      ? 'MessageCircle'
      : m.kind === 'body'
        ? 'Skull'
        : 'Search'
  return `<button class="pin ${m.done ? 'done' : m.hot ? 'hot' : ''} ${m.kind} ${m.top < 115 ? 'below' : ''}" aria-labelledby="pin-name-${i}" data-key="pin:${i}">
    <i>${icon(symbol)}</i><span id="pin-name-${i}">${m.name}${detail}</span></button>`
}
function refresh() {
  stage.sync(s)
  const room = rooms[s.room]
  get('hud').innerHTML =
    `<div class="location"><span class="kicker">Rookwood Hall</span><h3>${room.name}</h3></div>
    <div class="objective"><span class="kicker">${icon('Crosshair')} ${s.elapsed === 360 ? '6 am' : s.mode === 0 && s.body ? 'The case' : 'Next step'}</span><div>${objective(s)}</div></div>
    <div class="clock ${s.elapsed >= 300 ? 'warn' : ''}">${icon('Clock')}<div>${time(s)}<small>${(360 - s.elapsed) / minutes[s.mode]} ${360 - s.elapsed === minutes[s.mode] ? 'action' : 'actions'} left</small></div></div>
    ${small('mute', prefs.mute ? 'Unmute' : 'Mute', prefs.mute ? 'VolumeX' : 'Volume2')}${small('pause', 'Pause · Esc', 'Pause')}`
  get('pins').innerHTML = stage.markers.map(pin).join('')
  positionPins()
  get('bar').innerHTML = `
    <div class="readouts"><span>${icon('Fingerprint')}${evidence(s).filter(Boolean).length}/3 clues</span><span>${icon('FileText')}${documents(s).length} ${documents(s).length === 1 ? 'page' : 'pages'}</span></div>
    ${button('map', 'Map <kbd>M</kbd>', 'MapIcon')}${button('journal', 'Journal <kbd>J</kbd>', 'BookOpen')}
    ${s.level >= 1 ? small('scan', 'Look for hidden documents with the brass lens', 'Eye') : ''}
    ${button('accuse', 'Accuse', 'Scale', 'red')}
    <div class="hint">Click a person or object<br>WASD to walk · E to interact</div>`
}
function positionPins() {
  const pins = get('pins').children
  stage.markers.forEach((m, i) => {
    const el = pins[i] as HTMLElement
    if (i !== 4 && el.style.left) return
    el.style.left = m.x / 11 + '%'
    el.style.top = Math.max(34, m.top) / 6 + '%'
  })
}
function map() {
  show(
    'map',
    'Guests change rooms at 2 and 4 am',
    'Mansion map',
    `
    <p class="muted">Choose a room to travel. Counts show furnishings searched.</p><div class="map">${rooms
      .map((r, i) => {
        const g = present(s, i),
          here = s.room === i,
          dead = s.scene === i && !s.body,
          witness =
            s.mode !== 0 &&
            s.body &&
            s.witnesses.some((v, j) => g === v && !known(s, j + 1) && !evidence(s)[j + 1])
        return button(
          'room:' + i,
          `<img alt="" src="./assets/${r.items[0].path.replace('.png', '.webp')}"><strong>${r.name}</strong>
      <span>${cast[g].name}</span><small>${here ? icon('MapPin') : ''}${dead ? 'Victim' : witness ? 'Witness' : here ? 'Here' : s.visits.includes(i) ? 'Visited' : 'Unvisited'} · ${s.searched.filter((p) => Math.floor(p / 4) === i).length}/4</small>`,
          undefined,
          (here ? 'chosen ' : '') + (dead || witness ? 'gold' : ''),
        )
      })
      .join('')}</div>${s.mode === 0 ? '' : `<p class="muted">${objective(s)}</p>`}`,
    'wide',
  )
}
function travel(i: number) {
  if (s.room === i) return close()
  transition(s, i, () => {
    s.room = i
    if (!s.visits.includes(i)) s.visits.push(i)
    save()
    close()
  })
}
function scan() {
  const r = s.room
  if (s.searched.includes(s.pages[r])) return toast('You’ve already found the hidden document in this room.')
  sound.cue('glass')
  toast('The lens reveals blue fibres. Search the ' + furnishing(s.pages[r]).name.toLowerCase() + '.')
}
function charge(kind: 'body' | 'search' | 'ask' | 'press' | 'confront', id: number) {
  const prior = s.elapsed
  if (investigate(s, kind, id)) {
    save()
    if (Math.floor(prior / 120) !== Math.floor(s.elapsed / 120)) {
      sound.cue('hour')
      toast(
        s.elapsed === 360
          ? 'It’s six. Review your notes and make your accusation.'
          : 'The guests have moved. Check the map to find them.',
      )
    }
    refresh()
    return true
  }
  return false
}
function select(m: Target) {
  if (!m.done && s.elapsed >= 360) return accuse()
  if (m.kind === 'ask') return talk(m.id)
  const fresh = charge(m.kind, m.id)
  if (m.kind === 'body') {
    if (fresh) sound.cue('found')
    show(
      'body',
      'Victim · ' + rooms[s.scene].name,
      cast[s.victim].name,
      `
      <div class="quote">${portrait(s.victim)}<p>${methods[s.method][1]}</p></div><div class="sceneNotes">${report(
        s,
      )
        .split('\n')
        .slice(1)
        .map((text) => '<p>' + text + '</p>')
        .join('')}</div>
      ${s.mode === 0 ? '' : `<p class="gold">${objective(s)}</p>`}${button('close', 'Continue', 'ArrowRight', 'primary')}`,
      'wide',
    )
    return
  }
  const idx = s.spots.indexOf(m.id),
    page = s.pages.includes(m.id)
  if (fresh && (idx >= 0 || page)) sound.cue('found')
  show(
    'search',
    idx >= 0 ? 'Evidence  ·  ' + labels[idx] : page ? 'Document found' : 'No evidence found',
    idx >= 0 ? s.truth[idx] : m.name,
    `
    ${idx >= 0 ? `<img class="clue" alt="" src="./assets/evidence/${evidenceArt(s)[idx]}.webp">` : ''}
    <p>${finding(s, m.id)}</p>${page || s.mode !== 0 || s.elapsed === 360 ? `<p class="muted">${page ? archiveHint() : objective(s)}</p>` : ''}
    ${button('close', 'Continue', 'ArrowRight', 'primary')}`,
  )
}
const interviewIcons = {
  keepsake: 'Search',
  register: 'BookOpen',
  ask: 'MessageCircle',
  host: 'CircleHelp',
  show: 'Search',
  press: 'Feather',
  confront: 'Fingerprint',
  account: 'BookOpen',
} as const
function transcript(turns: Exchange[]) {
  return turns
    .map((t) => `<div class="statement"><strong>${t.prompt}</strong><br>“${t.reply}”</div>`)
    .join('')
}
function talk(g: number, response?: InterviewAction) {
  const guest = cast[g],
    { past, choices } = conversation(s, g)
  const last = past.at(-1)
  const moved = locate(s, g) !== s.room
  const urgent = last?.action === 'host' ? 'press' : last?.action === 'ask' ? 'show' : 'confront'
  const options = choices
    .sort((a, b) => Number(b.action === urgent) - Number(a.action === urgent))
    .map(({ action, prompt }) => {
      const duration =
        action === 'ask' ? price(s, true) : action === 'press' || action === 'confront' ? price(s) : 0
      const cost = duration ? timeCost(duration) : '<small>Free</small>'
      return button(action + ':' + g, '<span>' + prompt + '</span>' + cost, interviewIcons[action])
    })
  const previous = past.length
    ? `<details class="history"><summary>Earlier in this interview</summary><p>“${guest.voice.greeting}”</p>${transcript(past.slice(0, -1))}</details>`
    : ''
  const expression =
    last?.action === 'confront' || last?.action === 'account' ? 3 : response ? 2 : last ? 1 : 0
  show(
    'talk',
    guest.role,
    guest.name,
    `${last ? '<p class="asked">' + last.prompt + '</p>' : ''}
    <div class="quote">${portrait(g, expression)}<p>“${last?.reply ?? guest.voice.greeting}”</p></div>
    ${previous}
    ${moved ? `<p class="muted">${s.elapsed === 360 ? 'It’s six. You can still review this interview in your journal.' : guest.name + ' has gone to the ' + rooms[locate(s, g)].name + '.'}</p>` : '<nav>' + options.join('') + '</nav>'}
    ${button('close', 'End interview', 'ArrowRight', 'plain')}`,
    'interview',
  )
}
function archiveHint() {
  const remaining = 3 - documents(s).length
  if (remaining === 3) return 'No documents collected.'
  const discovery =
    'Miss Ward, the village schoolmistress, split her evidence against Sir Edgar between nine blue envelopes. She hid them separately so one discovery couldn’t cost her the whole story. Her reporter is stranded across the river.'
  if (remaining <= 0)
    return 'You have enough pages to expose Sir Edgar. Choose whether to publish them when you accuse.'
  if (s.elapsed === 360) return 'You needed three pages from this case to expose Sir Edgar.'
  return (
    (remaining === 2 ? discovery + ' ' : '') +
    'Find ' +
    (remaining === 1 ? 'one more page' : 'two more pages') +
    ' tonight to expose Sir Edgar’s blackmail to the press.'
  )
}
function statements() {
  const guests = new Set([
    ...Object.keys(s.history ?? {}).map(Number),
    ...s.asked,
    ...(s.hosts ?? []),
    ...s.pressed,
  ])
  return (
    Array.from(guests, (g) => {
      const guest = cast[g]
      return `<div class="entry">${portrait(g)}<div><strong>${guest.name} · ${guest.role}</strong>
      <div class="statement">“${guest.voice.greeting}”</div>
      ${transcript(conversation(s, g).past)}</div></div>`
    }).join('') || '<p>Interview a guest to record their answers here.</p>'
  )
}
function journal() {
  const found = evidence(s)
  const sections = [
    `<p class="muted">${briefing} Their task was to deliver unsigned messages without being recognised.</p>${s.body ? `<p class="note">${report(s).replaceAll('\n', '<br>')}</p>` : '<p>Examine the body in the ' + rooms[s.scene].name + ' to find out how ' + cast[s.victim].name + ' died.</p>'}
    ${s.spots
      .map((p, i) => {
        if (!found[i] && (s.mode === 0 || (!s.body && !known(s, i)))) return ''
        const r = known(s, i) ? Math.floor(p / 4) : s.body ? locate(s, s.witnesses[i - 1]) : s.scene
        return `<div class="entry">${found[i] ? '<img class="clue" alt="" src="./assets/evidence/' + evidenceArt(s)[i] + '.webp">' : icon('Search')}
        <div><strong>${found[i] ? labels[i] + ' · ' + s.truth[i] : lead(s, i)}</strong><br>${found[i] ? finding(s, p) : known(s, i) ? 'Search this spot for evidence.' : s.body ? 'Ask this guest what they saw.' : 'Check the victim’s belongings for leads.'}</div>
        ${found[i] ? '' : small('room:' + r, 'Go to ' + rooms[r].name, 'MapPin')}</div>`
      })
      .join('')}`,
    `<p class="muted">The steward gave each player a packet at the door and listed its contents here. Each find reveals another column. Compare the entries with the evidence at the top.</p><p class="muted">Click a name to cross it off or restore it. Use the pin to visit that guest.</p>
    <div class="register"><div class="guest"><b>Guest</b>${labels.map((_, i) => '<b>' + (found[i] ? s.truth[i] : 'Clue ' + (i + 1)) + '</b>').join('')}<span></span></div>
    ${s.order
      .map(
        (g) => `<div class="guest ${s.struck.includes(g) ? 'out' : ''}">
      ${button('strike:' + g, portrait(g) + cast[g].name)}${s.traits[g].map((v, i) => `<span>${found[i] ? v : '—'}</span>`).join('')}
      ${small('room:' + locate(s, g), 'Visit ' + cast[g].name + ' in the ' + rooms[locate(s, g)].name, 'MapPin')}</div>`,
      )
      .join('')}</div>`,
    statements(),
    `<p class="muted">${archiveHint()}</p>` +
      documents(s)
        .map(
          (p) =>
            `<div class="entry">${icon('FileText')}<div><strong>${roomOf(p)}</strong><br>${finding(s, p)}</div></div>`,
        )
        .join(''),
  ]
  show(
    'journal',
    time(s) + ' · ' + cast[s.victim].name,
    'Case journal',
    `
    <div class="row tabs">${['Leads', 'Guests', 'Statements', documents(s).length ? 'Blue Case' : 'Documents'].map((v, i) => button('tab:' + i, v, (['Search', 'Eye', 'MessageCircle', 'Archive'] as const)[i], tab === i ? 'chosen' : '')).join('')}</div>
    ${sections[tab]}${button('accuse', 'Accuse', 'Scale', 'red')}`,
    'wide',
  )
}
function accuse() {
  const selectList = (name: string, values: string[], current: number) =>
    `<label>${name}<select id="${name}"><option value="-1">Choose the ${name.toLowerCase()}</option>${values.map((v, i) => (v ? `<option value="${i}" ${i === current ? 'selected' : ''}>${v}</option>` : '')).join('')}</select></label>`
  show(
    'accuse',
    'Victim · ' + cast[s.victim].name,
    'Your accusation',
    `
    <p>You have one chance. Confirming your accusation ends the case.</p>
    ${selectList(
      'Killer',
      cast.map((g, i) => (i === s.victim ? '' : g.name)),
      suspect,
    )}
    ${selectList(
      'Weapon',
      methods.map((m) => m[0]),
      weapon,
    )}
    ${selectList(
      'Motive',
      motives.map((m) => m[0]),
      reason,
    )}
    ${documents(s).length >= 3 ? `<label><input type="checkbox" id="publish" ${publish ? 'checked' : ''}> Give Miss Ward’s evidence to the reporter</label>` : documents(s).length ? '<p class="muted">' + archiveHint() + '</p>' : ''}
    <div class="row">${button('journal', 'Review notes', 'BookOpen')}${button('submit', 'Confirm accusation', 'Scale', 'red')}</div>`,
  )
}
function finish() {
  if ([suspect, weapon, reason].includes(-1))
    return toast('Select the killer, weapon and motive before you confirm.')
  const { next, reward, correct, archive, confession } = resolve(
    s,
    data.career,
    suspect,
    weapon,
    reason,
    publish,
  )
  data.career = next
  delete data.active
  save()
  sound.cue(correct ? 'found' : 'end')
  const unlocked = ranks.slice(s.level + 1, rank(next.xp) + 1)
  show(
    'result',
    correct ? 'Case solved' : 'Case unsolved',
    correct
      ? 'The killer is caught'
      : suspect === s.killer
        ? 'Only part of the truth'
        : 'A wrongful accusation',
    `
    <div class="quote">${portrait(s.killer, 3)}<p><strong>${cast[s.killer].name}</strong> killed ${cast[s.victim].name} in the ${rooms[s.scene].name}. ${motives[s.motive][1]}</p></div>
    <p>Weapon · ${methods[s.method][0]}<br>Motive · ${motives[s.motive][0]}<br>Evidence · ${s.truth.join(' · ')}</p>
    ${correct ? '' : `<p class="warn">Your accusation<br>${cast[suspect].name} · ${methods[weapon][0]} · ${motives[reason][0]}</p>`}
    ${archive ? '<p>When the bridge reopens, you hand the envelopes to the reporter. Miss Ward signs her name beneath the story. Three more families come forward by noon.</p>' : documents(s).length ? '<p>The reporter leaves without the evidence. Miss Ward will have to face Sir Edgar herself.</p>' : ''}
    <div class="stats"><div><b>+${reward}</b>Case XP</div><div><b>${next.xp}</b>Career XP</div><div><b>${next.streak}</b>Win streak</div></div>
    ${confession ? '<p class="gold">Includes 15 XP for obtaining a confession</p>' : ''}
    ${unlocked.map((u) => '<p class="gold">Promoted to ' + u[0] + ' · ' + u[2] + ' unlocked</p>').join('')}
    <div class="row">${button('home', 'Main menu', 'Moon')}${button('again', 'New case', 'Search', 'primary')}</div>`,
    'wide',
  )
}

function act(code: string) {
  const [key, value] = code.split(':')
  const i = Number(value)
  switch (key) {
    case 'setup':
      setup()
      break
    case 'mode':
      mode = i
      setup()
      break
    case 'begin':
      start()
      break
    case 'resume':
      start(true)
      break
    case 'again':
      home()
      setup()
      break
    case 'pause':
      pause()
      break
    case 'home':
      home()
      break
    case 'career':
      career()
      break
    case 'archive':
      show(
        'archive',
        'Pages from past cases',
        'The Blue Case',
        data.career.pages
          .map((i) => '<p><strong>' + rooms[i].name + '</strong> · ' + rooms[i].secret + '</p>')
          .join(''),
        'wide',
        'career',
      )
      break
    case 'help':
      help()
      break
    case 'settings':
      settings()
      break
    case 'motion':
      prefs.motion = !prefs.motion
      settings()
      break
    case 'mute':
      prefs.mute = !prefs.mute
      sound.update()
      if (panel === 'settings') settings()
      else refresh()
      break
    case 'close':
      dismiss()
      break
    case 'map':
      map()
      break
    case 'room':
      travel(i)
      break
    case 'scan':
      scan()
      break
    case 'pin': {
      const m = stage.markers[i]
      stage.go(m, m)
      break
    }
    case 'host':
    case 'keepsake':
    case 'register':
    case 'account':
    case 'show':
      investigateFree(s, key, i)
      talk(i, key)
      break
    case 'ask':
    case 'confront':
    case 'press':
      charge(key, i)
      talk(i, key)
      break
    case 'journal':
      journal()
      break
    case 'tab':
      tab = i
      journal()
      break
    case 'strike': {
      const scroller = veil.querySelector('.modal')!
      const scroll = scroller.scrollTop
      if (s.struck.includes(i)) s.struck = s.struck.filter((v) => v !== i)
      else s.struck.push(i)
      journal()
      veil.querySelector('.modal')!.scrollTop = scroll
      break
    }
    case 'accuse':
      accuse()
      break
    case 'submit':
      finish()
      break
  }
  app.classList.toggle('still', !prefs.motion)
  save()
}
app.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLButtonElement>('button[data-key]')
  if (!el || travelling) return
  sound.start()
  sound.cue('click')
  act(el.dataset.key!)
})
app.addEventListener('input', (e) => {
  const input = e.target as HTMLInputElement
  if (input.dataset.volume) {
    const key = input.dataset.volume as 'music' | 'effects'
    prefs[key] = Number(input.value)
    input.style.setProperty('--level', input.value + '%')
    input.nextElementSibling!.textContent = input.value + '%'
    sound.update()
    save()
  }
  if (panel === 'accuse') {
    suspect = Number(get<HTMLSelectElement>('Killer').value)
    weapon = Number(get<HTMLSelectElement>('Weapon').value)
    reason = Number(get<HTMLSelectElement>('Motive').value)
    publish = get<HTMLInputElement>('publish')?.checked ?? false
  }
})
function point(e: PointerEvent) {
  const rect = canvas.getBoundingClientRect()
  return { x: (1100 * (e.clientX - rect.left)) / rect.width, y: (600 * (e.clientY - rect.top)) / rect.height }
}
canvas.onpointerdown = (e) => {
  if (e.button !== 0 || travelling) return
  sound.start()
  const p = point(e)
  stage.go(p, stage.markers[stage.hit(p)])
}
get('stage').onpointermove = (e) => {
  const marker = (e.target as Element).closest<HTMLButtonElement>('.pin')
  const i = marker ? Number(marker.dataset.key!.split(':')[1]) : stage.hit(point(e))
  stage.hover = i
  canvas.style.cursor = i >= 0 ? 'pointer' : 'crosshair'
  Array.from(get('pins').children).forEach((n, j) => n.classList.toggle('hover', i === j))
}
get('stage').onpointerleave = () => {
  stage.hover = -1
  Array.from(get('pins').children).forEach((n) => n.classList.remove('hover'))
}
const arrows: Record<string, string> = { arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd' }
window.addEventListener('keydown', (e) => {
  if (travelling || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
  const k = e.key.toLowerCase()
  sound.start()
  if (k === 'escape') {
    if (panel) dismiss()
    else if (playing) pause()
    return
  }
  if (!playing || panel === 'result' || e.target instanceof HTMLSelectElement) return
  if (panel) {
    if ((k === 'm' && panel === 'map') || (k === 'j' && panel === 'journal')) close()
    return
  }
  if (k === 'm') map()
  if (k === 'j') journal()
  if (k === 'e') {
    const m = stage.nearest()
    stage.go(m, m)
  }
  if (['a', 'w', 's', 'd'].includes(k) || arrows[k]) {
    e.preventDefault()
    stage.keys.add(arrows[k] || k)
  }
})
window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase()
  stage.keys.delete(arrows[key] || key)
})
window.onblur = () => stage.keys.clear()
document.addEventListener('visibilitychange', () => {
  stage.keys.clear()
  sound.update()
})
let last = performance.now()
function renderFrame(now: number) {
  if (now - last < (playing && !panel ? 14 : 49)) {
    requestAnimationFrame(renderFrame)
    return
  }
  const dt = Math.min(0.12, (now - last) / 1000)
  last = now
  if (playing) {
    stage.draw(s, dt, !panel && !travelling, prefs.motion)
    positionPins()
  } else sound.tick(-1, { x: 0, y: 0 }, false, dt)
  requestAnimationFrame(renderFrame)
}
home()
app.classList.toggle('still', !prefs.motion)
requestAnimationFrame(renderFrame)
