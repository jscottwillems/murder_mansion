import '@fontsource/cinzel-decorative/latin-700.css'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/source-sans-3/latin-400.css'
import '@fontsource/source-sans-3/latin-600.css'
import '@fontsource/bodoni-moda/latin-600.css'
import '@fontsource/bodoni-moda/latin-400.css'
import './style.css'
import './menu.css'
import './journal.css'
import './reports.css'
import { titleCoat } from './coat.ts'
import { titleCrows } from './crows.ts'
import { titleRoses } from './roses.ts'
import { titlePuddles } from './puddles.ts'
import { floorPlan } from './floorPlan.ts'
import {
  createElement,
  BookOpen,
  Map as MapIcon,
  Scale,
  ArrowLeft,
  Volume2,
  VolumeX,
  X,
  ArrowRight,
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
  Crosshair,
  Pause,
  Skull,
  FileText,
  MapPin,
} from 'lucide'
import { askButler, butler, butlerTopics, hintCost } from './butler.ts'
import { diningRoom, rooms, furnishing, roomOf, searchStep } from './house.ts'
import { dawn, deathOf, night, type Death } from './night.ts'
import { clock } from './clock.ts'
import {
  cast,
  guestName,
  restoreGuestNames,
  conversation,
  greeting,
  type Exchange,
  type InterviewAction,
  investigateFree,
  labels,
  rank,
  ranks,
  modes,
  costs,
  type TimedAction,
  generate,
  openingFor,
  assignment,
  invitation,
  previousCase,
  rookie,
  documents,
  evidence,
  known,
  lead,
  objective,
  exhibit,
  report,
  laterReport,
  finding,
  reconstruction,
  methods,
  motives,
  resolve,
  locate,
  time,
  investigate,
  price,
  type Run,
  type PreviousCase,
  type Profile,
} from './case.ts'
import { Sound, type Preferences } from './audio.ts'
import { changeScene, openTitle, travelling } from './curtain.ts'
import { Stage, prepare, warm, type Target } from './stage.ts'

const icons = {
  BookOpen,
  MapIcon,
  Scale,
  ArrowLeft,
  Volume2,
  VolumeX,
  X,
  ArrowRight,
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
  Crosshair,
  Pause,
  Skull,
  FileText,
  MapPin,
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
const choice = (key: string, label: string, selected: boolean) =>
  `<button data-key="${key}" aria-pressed="${selected}" class="${selected ? 'chosen' : ''}">${label}</button>`
let opener: string | undefined
const app = get('app')
const storageKey = 'rookwood.1'
const practice = new URLSearchParams(location.search).has('practice')
type Save = { career: Profile; active?: Run; previous?: PreviousCase; prefs: Preferences }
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
    if (loaded.career && loaded.prefs && Array.isArray(loaded.career.pages)) {
      if (loaded.active) restoreGuestNames(loaded.active)
      data = loaded
    }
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
app.innerHTML = `<div id="home"><div class="backdrop" aria-hidden="true"><div class="title-art">
<div class="clouds"></div>
<div class="gate-lamp left"></div><div class="gate-lamp right"></div>
<canvas id="puddles" width="920" height="331"></canvas>
<div id="lightning"></div><canvas id="crows" width="1672" height="310"></canvas><canvas id="coat"></canvas>
<canvas id="roses" width="1672" height="301"></canvas></div></div>
<div class="rain"></div><section id="menu"></section>
<button type="button" id="title-sound" hidden>${icon('Volume2')}Enable sound</button></div>
<section id="play" hidden><header id="hud"></header><div id="space"><div id="stage">
<canvas id="scene" width="1650" height="900" aria-label="Rookwood Hall"></canvas><div id="pins"></div>
</div></div><footer id="bar"></footer></section><div id="veil" hidden></div><div id="toast" role="status"></div>`
sound.onTitleBlocked = (blocked) => {
  get('title-sound').hidden = !blocked
}
const canvas = get<HTMLCanvasElement>('scene')
const drawCoat = titleCoat(get<HTMLCanvasElement>('coat'))
const drawCrows = titleCrows(get<HTMLCanvasElement>('crows'))
const drawRoses = titleRoses(get<HTMLCanvasElement>('roses'))
const drawPuddles = titlePuddles(get<HTMLCanvasElement>('puddles'))
const gateLamps = app.querySelectorAll<HTMLElement>('.gate-lamp')
const lightning = get('lightning')
const stage = new Stage(canvas, sound, select)
const veil = get('veil')

function flickerLamps(seconds: number) {
  gateLamps.forEach((lamp, i) => {
    // Separate rhythms keep the flames independent, with an occasional deeper dip.
    const t = seconds * (1 + i * 0.13) + i * 7
    const flutter = 0.075 * Math.sin(t * 8) + 0.05 * Math.sin(t * 17.3) + 0.025 * Math.sin(t * 27)
    const dip = Math.max(0, Math.sin(t * 2.2) * Math.cos(t * 3.1)) ** 4
    lamp.style.setProperty('--light', (1 + flutter - 0.23 * dip).toFixed(3))
  })
}

let nextFlash = 3
function updateLightning(dt: number) {
  nextFlash -= dt
  if (nextFlash > 0) return
  nextFlash = 6 + Math.random() * 6

  // Favor the larger cloud bank to the left of the moon.
  const x = (Math.random() < 0.7 ? 53 : 82) + Math.random() * 10
  lightning.style.setProperty('--strike', x + '%')
  const peak = 0.5 + Math.random() * 0.45
  const duration = 460 + Math.random() * 300
  const frames = [
    { opacity: 0, offset: 0 },
    { opacity: peak, offset: 0.06, easing: 'ease-out' },
    { opacity: peak * 0.21, offset: 0.24 },
  ]
  if (Math.random() < 0.4) {
    frames.push({ opacity: peak * 0.8, offset: 0.3, easing: 'ease-out' })
  }
  frames.push({ opacity: peak * 0.09, offset: 0.55 }, { opacity: 0, offset: 1 })
  lightning.animate(frames, duration)
}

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
  <h1><span>Murder</span> <span>Mansion</span></h1>
  <div class="subtitle">The Rookwood Invitation</div>
  <nav class="choices" aria-label="Main menu">
  ${data.active ? button('resume', 'Continue case') : ''}
  ${button('setup', 'New case')}
  ${button('career', 'Career')}
  ${button('help', 'How to play')}
  ${button('settings', 'Settings')}
  </nav>`
  close()
  if (!saved) toast('This browser can’t save your progress.')
}
let bulletin = ''
const coinArt = '<span class="coin" aria-hidden="true">1</span>'
let actionStart: number | undefined
function show(key: string, kicker: string, title: string, body: string, style = '', returnTo = '') {
  stage.cancel()
  const samePanel = panel === key
  const scroll =
    samePanel && (key === 'settings' || key === 'setup') ? veil.querySelector('.modal')?.scrollTop : 0
  const focused =
    document.activeElement instanceof HTMLButtonElement ? document.activeElement.dataset.key : ''
  if (!panel) opener = focused
  panel = key
  back = returnTo
  const menu = ['setup', 'career', 'help', 'settings', 'pause', 'archive'].includes(key)
  veil.classList.toggle('menu-view', menu)
  veil.hidden = false
  const exit =
    menu && key !== 'pause'
      ? button('close', 'Back', 'ArrowLeft', 'back')
      : key === 'result' || key === 'pause'
        ? ''
        : small('close', 'Close', 'X')
  const divider = ['body', 'search', 'talk'].includes(key)
    ? clock(s, actionStart)
    : '<div class="rule" aria-hidden="true"></div>'
  actionStart = undefined
  const heading =
    key === 'journal' || key === 'result'
      ? ''
      : `<div class="kicker">${kicker}</div><h2>${title}</h2>${divider}`
  veil.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${title}" class="panel ${style}" data-panel="${key}">
  ${exit}
  <div class="modal">${heading}${bulletin}${body}</div></section>`
  bulletin = ''
  get('home').inert = get('play').inert = true
  const focus =
    samePanel && focused && key !== 'talk'
      ? veil.querySelector<HTMLButtonElement>(`[data-key="${focused}"]`)
      : null
  const target =
    focus ??
    veil.querySelector<HTMLButtonElement>('.choices button, .modes .chosen') ??
    veil.querySelector('button')
  if (target && veil.querySelector('#coin-pickup')) target.setAttribute('aria-describedby', 'coin-pickup')
  target?.focus({ preventScroll: true })
  if (scroll) veil.querySelector('.modal')!.scrollTop = scroll
}
function close() {
  panel = back = ''
  veil.hidden = true
  veil.innerHTML = ''
  get('home').inert = get('play').inert = false
  if (playing) refresh()
  if (opener)
    get(playing ? 'play' : 'home')
      .querySelector<HTMLButtonElement>(`[data-key="${opener}"]`)
      ?.focus({ preventScroll: true })
  opener = undefined
}
function dismiss() {
  if (panel === 'result') home()
  else if (back === 'career') career()
  else if (back === 'pause') pause()
  else if (back === 'journal') journal()
  else close()
}
// Preview the actual draw. Only entering the mansion can replace an unfinished case.
let draft: Run
function setup() {
  if (panel !== 'setup') {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0]
    draft = generate(seed, mode, rank(data.career.xp), data.active ?? data.previous)
  } else draft.mode = mode
  const opening = openingFor(draft)
  const rates = costs[mode]
  show(
    'setup',
    'Rookwood Hall · Autumn 1931',
    opening.title,
    `
    <p>Ten guests received the same unsigned invitation. ${invitation(draft)} ${opening.cue} No one knows who owns the mansion.</p>
    <p>${assignment(draft)}</p>
    <div class="row modes" role="group" aria-label="Difficulty">${modes.map((m, i) => (i === 2 && rank(data.career.xp) < 3 ? '' : choice('mode:' + i, m, i === mode))).join('')}</div>
    <div class="mode-info" aria-live="polite"><strong>Searches ${rates.search - searchStep}–${rates.search + searchStep} min · Statements ${rates.ask} min</strong>${mode ? 'Witnesses describe hiding places indirectly. Match the clues to the guest register.' : 'The scene report names the guests to interview. Follow their leads and compare the clues with the guest register.'}</div>
    ${data.active ? '<p class="warn">A new case replaces your unfinished one. You keep your rank, XP and collected pages.</p>' : ''}
    ${button('begin', data.active ? 'Replace saved case' : 'Enter the mansion', 'ArrowRight', 'primary')}`,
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
      [p.pages.length + '/9', 'Pages found'],
    ]
      .map(([n, t]) => `<div><b>${n}</b>${t}</div>`)
      .join('')}</div>
    <p class="muted">Finish a case to bank XP from clues and pages. Solve it quickly for a bonus. You keep each promotion.</p>
    ${ranks[l + 1] ? `<div class="promotion"><progress aria-label="Progress to next rank" value="${p.xp - ranks[l][1]}" max="${ranks[l + 1][1] - ranks[l][1]}"></progress>${ranks[l + 1][1] - p.xp} XP to ${ranks[l + 1][0]}</div>` : ''}
    ${ranks.map(([title, xp, item, detail], i) => `<div class="entry ${i === l ? 'current' : ''} ${i <= l ? 'gold' : ''}">${icon(i <= l ? 'Award' : 'Lock')}<div><strong>${title} · ${xp} XP</strong><br>${item} — ${detail}</div></div>`).join('')}
    ${p.pages.length ? button('archive', 'Read the house papers', 'Archive') : ''}`,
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
    <ol class="instructions">
      <li><strong>Examine the body</strong>Click the skull to learn how the victim died and whom to question. Click a guest to talk or a furnishing to search. Move closer or hover over either to see the time cost. Use WASD or the arrow keys to walk and E to interact.</li>
      <li><strong>Follow the leads</strong>Press M to find guests and travel. Guests move as you investigate. Travel, reading and free questions stop the clock.</li>
      <li><strong>Watch the clock</strong>The gold ring shows how much time you have until six. Check the cost before you act. A quick follow-up takes less time than a confrontation. Your last action can use the remaining minutes.</li>
      <li><strong>Watch for further attacks</strong>The killer seeks out isolated guests and won’t strike in your room. If a witness dies, examine their belongings for free. Their notes may preserve a lead.</li>
      <li><strong>Compare the clues</strong>Press J and open Guests. Match your three clues to the butler’s record of what each guest received. Click a name to cross it off.</li>
      <li><strong>Make one accusation</strong>Identify the weapon and motive for the first murder. At six the search ends, but you can still review your journal and accuse.</li>
      <li><strong>Ask the butler</strong>Mr Pritchard answers for ${hintCost} coins each in the Dining Room, without using time. Examine the victim for room hints. Find coins in furnishings or conversations.</li>>
      <li><strong>House papers</strong>Blue envelopes hold copies of the orders for tonight. Find three to ask the Chronicle to investigate who arranged the dinner. This is optional.</li>
    </ol>`,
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
    <div class="preferences">${choice('mute', 'Mute audio', prefs.mute)}${choice('motion', 'Reduce motion', !prefs.motion)}</div>
    <p class="muted">${practice ? 'Practice mode leaves your saved case and career unchanged.' : saved ? 'This browser saves your case and career automatically.' : 'This browser can’t save your progress.'}</p>${button('close', 'Done', undefined, 'primary')}`,
    '',
    playing ? 'pause' : '',
  )
}
function pause() {
  show(
    'pause',
    rooms[s.room].name + ' · ' + time(s),
    'Case paused',
    `<nav class="choices" aria-label="Pause menu">
    ${button('close', 'Resume')}${button('career', 'Career')}
    ${button('help', 'How to play')}${button('settings', 'Settings')}
    ${button('home', practice || !saved ? 'Main menu' : 'Save & return to menu')}</nav>`,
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
  const next = resume ? data.active! : draft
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
  if (m.kind === 'butler')
    return `<button class="pin ask butler" aria-labelledby="pin-name-${i}" data-key="pin:${i}">
      <i>${icon('MessageCircle')}</i><span id="pin-name-${i}">${m.name}<small>Butler · ${s.elapsed < dawn ? hintCost + ' coins' : 'Closed'}</small></span></button>`
  const verb = { body: 'examine', search: 'search', ask: 'question' }[m.kind]
  const later = m.kind === 'body' && m.id !== s.victim
  const cost = price(s, m.kind, m.id)
  const badge = m.kind === 'search' && !m.done && cost ? `<b aria-hidden="true">${cost}m</b>` : ''
  const detail = m.done
    ? ''
    : later
      ? '<small>Free to examine</small>'
      : s.elapsed === dawn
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
    <i>${icon(symbol)}</i>${badge}<span id="pin-name-${i}">${m.name}${detail}</span></button>`
}
function refresh() {
  stage.sync(s)
  const room = rooms[s.room]
  get('hud').innerHTML =
    `<div class="location"><span class="kicker">Rookwood Hall</span><h3>${room.name}</h3></div>
    <div class="objective"><span class="kicker">${icon('Crosshair')} ${s.elapsed === dawn ? '6 am' : s.mode === 0 && s.body ? 'The case' : 'Next step'}</span><div>${objective(s)}</div></div>
    ${clock(s)}
    ${small('mute', prefs.mute ? 'Unmute' : 'Mute', prefs.mute ? 'VolumeX' : 'Volume2')}${small('pause', 'Pause · Esc', 'Pause')}`
  get('pins').innerHTML = stage.markers.map(pin).join('')
  positionPins()
  get('bar').innerHTML = `
    <div class="readouts"><span>${icon('Fingerprint')}${evidence(s).filter(Boolean).length}/3 clues</span><span>${icon('FileText')}${documents(s).length} ${documents(s).length === 1 ? 'page' : 'pages'}</span><span>${coinArt}${s.coins ?? 0} ${s.coins === 1 ? 'coin' : 'coins'}</span></div>
    ${button('map', 'Map <kbd>M</kbd>', 'MapIcon')}${button('journal', 'Journal <kbd>J</kbd>', 'BookOpen')}
    ${s.level >= 1 ? small('scan', 'Look for hidden documents with the brass lens', 'Eye') : ''}
    ${button('accuse', 'Accuse', 'Scale', 'red')}
    <div class="hint">Click a person or object<br>WASD to walk · E to interact</div>`
}
function positionPins() {
  const pins = get('pins').children
  stage.markers.forEach((m, i) => {
    const el = pins[i] as HTMLElement
    el.toggleAttribute('hidden', !stage.pinVisible(m))
    if (m.kind !== 'ask' && el.style.left) return
    el.style.left = m.x / 11 + '%'
    el.style.top = Math.max(34, m.top) / 6 + '%'
  })
}
function map() {
  show(
    'map',
    'Rookwood Hall',
    'Mansion map',
    `${floorPlan(s, icon('MapPin'), icon('Search'))}
    <div class="map-key"><span>${icon('MapPin')} You are here</span><span>${icon('Search')} Furnishings searched</span>
    <span>† Dead</span><span>${icon('Clock')} Guests move as time passes</span></div>
    <div class="map-guide">Choose a room to travel. Butler · ${butlerStatus()}${s.mode === 0 ? '' : ` <strong>${objective(s)}</strong>`}</div>`,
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
function charge(kind: TimedAction | 'butler', id: number) {
  const prior = s.elapsed
  const priorCoins = s.coins ?? 0
  const count = night(s).deaths.length
  if (kind === 'butler' ? askButler(s, id) : investigate(s, kind, id)) {
    save()
    actionStart = prior
    const deaths = night(s).deaths.slice(count)
    if (deaths.length) {
      for (const death of deaths) {
        bulletin += `<p role="status" class="death-notice">${icon('Skull')} ${guestName(s, death.guest)} has been found dead in the ${rooms[death.room].name}.</p>`
        if (suspect === death.guest) suspect = -1
      }
      sound.cue('hour')
    } else if (Math.floor(prior / 60) !== Math.floor(s.elapsed / 60)) sound.cue('hour')
    if (s.elapsed === dawn && prior < dawn) toast('It’s six. Review your notes and make your accusation.')
    refresh()
    if ((s.coins ?? 0) > priorCoins) {
      bulletin += `<div id="coin-pickup" role="status">${coinArt}
        +1 coin ${kind === 'search' ? 'found' : 'received'} · Balance: ${s.coins}</div>`
      sound.cue('coin')
    }
    return true
  }
  return false
}
function clueArt(item: ReturnType<typeof exhibit>) {
  return `<span class="clue" aria-hidden="true" style="background-image:url('./assets/evidence.webp');background-position:${item.column * 50}% ${item.row * 100}%"></span>`
}
function furnishingArt(id: number) {
  const { path, frames, w, h } = furnishing(id)
  // Use one frame from the same sheet as the stage, including animated props.
  return `<span class="furnishing-art" aria-hidden="true" style="aspect-ratio:${w}/${h};--width:${w / Math.max(w, h)}">
    <img alt="" src="./assets/${path.replace('.png', '.webp')}" style="width:${frames * 100}%">
  </span>`
}
function select(m: Target) {
  if (m.kind === 'butler') return talkButler()
  if (!m.done && s.elapsed >= dawn && !(m.kind === 'body' && m.id !== s.victim)) return accuse()
  if (m.kind === 'ask') return talk(m.id)
  const fresh = charge(m.kind, m.id)
  if (m.kind === 'body') {
    if (fresh) sound.cue('found')
    if (m.id !== s.victim) {
      show(
        'body',
        'Further murder · ' + rooms[s.room].name,
        guestName(s, m.id),
        `<div class="quote">${portrait(m.id)}<p>${laterReport(s, m.id)}</p></div>
        ${button('close', 'Continue', 'ArrowRight', 'primary')}`,
        'report',
      )
      return
    }
    show(
      'body',
      'Victim · ' + rooms[s.scene].name,
      guestName(s, s.victim),
      `
      <div class="quote">${portrait(s.victim)}<p>${methods[s.method][1]}</p></div><div class="sceneNotes">${report(
        s,
      )
        .split('\n')
        .slice(1)
        .map((text) => '<p>' + text + '</p>')
        .join('')}</div>
      ${s.mode === 0 ? '' : `<p class="gold">${objective(s)}</p>`}${button('close', 'Continue', 'ArrowRight', 'primary')}`,
      'report wide',
    )
    return
  }
  const idx = s.spots.indexOf(m.id),
    item = idx >= 0 ? exhibit(s, idx) : null,
    page = s.pages.includes(m.id)
  if (fresh && (idx >= 0 || page)) sound.cue('found')
  show(
    'search',
    item ? 'Evidence · ' + item.detail : page ? 'Document found' : 'No evidence found',
    item ? item.name : page ? 'The house papers' : m.name,
    `
    ${item ? clueArt(item) : furnishingArt(m.id)}
    <div class="source-line">${rooms[s.room].name}${item || page ? ' · ' + m.name : ''}</div>
    <p>${finding(s, m.id)}</p>${page || s.mode !== 0 || s.elapsed === dawn ? `<p class="muted">${page ? archiveHint() : objective(s)}</p>` : ''}
    ${button('close', 'Continue', 'ArrowRight', 'primary')}`,
    page ? 'report house-paper' : 'report',
  )
}
const staffPortrait = `<span class="portrait staff" aria-hidden="true" style="--face:url('${portraitRoot}butler.webp');--expression:0%"></span>`
function butlerStatus() {
  if (s.elapsed >= dawn) return 'Interviews ended at six.'
  return `Each answer: ${hintCost} coins · Balance: ${s.coins ?? 0}.`
}
function talkButler(index?: number) {
  if (s.room !== diningRoom) return
  if (index !== undefined && !charge('butler', index)) return
  const last = s.butlerNotes?.at(-1)
  const topics = butlerTopics(s)
  const welcome = s.elapsed >= dawn ? 'It is six, Detective. I must see the guests out.' : 'What would you like to know, Detective?'
  const menu = topics
    .map((turn) =>
      button(
        'butler:' + turn.index,
        '<span>' + turn.prompt + '</span><span>' + hintCost + ' coins</span>',
        turn.index ? 'CircleHelp' : 'Search',
      ),
    )
    .join('')
  const hint = s.elapsed >= dawn ? '' : !s.body ? ' Examine the victim first for a hint.' : (s.coins ?? 0) < 3 ? ' Find coins in furnishings or through conversations.' : !topics.some((t) => t.index === 0) ? ' No new room hints available.' : ''
  show(
    'talk', 'Butler · Dining Room', butler,
    `${last ? '<p class="asked">' + last.prompt + '</p>' : ''}
    <div class="quote">${staffPortrait}<p>“${last?.reply ?? welcome}”</p></div>
    <p class="gold">${butlerStatus()}${hint}</p>
    ${menu ? '<nav>' + menu + '</nav>' : ''}${button('close', 'End conversation', 'ArrowRight', 'plain')}`,
    'interview',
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
function transcript(turns: Pick<Exchange, 'prompt' | 'reply'>[]) {
  return turns
    .map((t) => `<div class="statement"><strong>${t.prompt}</strong><br>“${t.reply}”</div>`)
    .join('')
}
function talk(g: number, response?: InterviewAction) {
  const guest = cast[g],
    { past, choices } = conversation(s, g)
  const last = past.at(-1)
  const urgent = last?.action === 'host' ? 'press' : last?.action === 'ask' ? 'show' : 'confront'
  const options = choices
    .sort((a, b) => Number(b.action === urgent) - Number(a.action === urgent))
    .map(({ action, prompt }) => {
      const duration = price(s, action, g)
      const cost = duration ? timeCost(duration) : '<small>Free</small>'
      const optional = (action === 'ask' || action === 'show') && !s.witnesses.includes(g)
      const topic = optional ? '<small>House papers · Optional</small>' : ''
      return button(action + ':' + g, '<span>' + topic + prompt + '</span>' + cost, interviewIcons[action])
    })
  const previous = past.length
    ? `<details class="history"><summary>Earlier in this interview</summary><p>“${greeting(s, g)}”</p>${transcript(past.slice(0, -1))}</details>`
    : ''
  const expression =
    last?.action === 'confront' || last?.action === 'account' ? 3 : response ? 2 : last ? 1 : 0
  show(
    'talk',
    guest.role,
    guestName(s, g),
    `${last ? '<p class="asked">' + last.prompt + '</p>' : ''}
    <div class="quote">${portrait(g, expression)}<p>“${last?.reply ?? greeting(s, g)}”</p></div>
    ${previous}
    ${s.elapsed === dawn ? '<p class="muted">It’s six. You can still review this interview in your journal.</p>' : '<nav>' + options.join('') + '</nav>'}
    ${button('close', 'End interview', 'ArrowRight', 'plain')}`,
    'interview',
  )
}
function archiveHint() {
  const remaining = 3 - documents(s).length
  if (remaining <= 0)
    return 'You have enough documents for the Chronicle to investigate who arranged the dinner. Decide whether to share them when you accuse.'
  if (s.elapsed === dawn) return 'The Chronicle needs three house papers from this case to investigate.'
  return 'The former housekeeper hid copies of the orders for tonight in nine blue envelopes, one per room. Find ' +
    (remaining === 3 ? 'three pages' : remaining === 1 ? 'one more page' : 'two more pages') +
    ' to take the story to the Chronicle. These papers are separate from the murder evidence.'
}
function statements() {
  const notes = s.butlerNotes?.length
    ? `<div class="entry">${staffPortrait}<div><strong>${butler} · Butler</strong>${transcript(s.butlerNotes)}</div></div>`
    : ''
  const guests = new Set([
    ...Object.keys(s.history ?? {}).map(Number),
    ...s.asked,
    ...(s.hosts ?? []),
    ...s.pressed,
  ])
  return (
    notes + Array.from(guests, (g) => {
      const guest = cast[g]
      return `<div class="entry">${portrait(g)}<div><strong>${guestName(s, g)} · ${guest.role}</strong>
      <div class="statement">“${greeting(s, g)}”</div>
      ${transcript(conversation(s, g).past)}</div></div>`
    }).join('') || '<p>Interview a guest to record their answers here.</p>'
  )
}
function deathEntry(d: Death) {
  const name = guestName(s, d.guest)
  const place = rooms[d.room].name
  return `<div class="entry">${icon('Skull')}<div><strong>${name} · ${place} · ${time(s, d.minute - s.elapsed)}</strong><br>
    ${d.examined ? laterReport(s, d.guest) : 'Found dead. Examine the body for free.'}</div>
    ${small('room:' + d.room, 'Go to ' + place, 'MapPin')}</div>`
}
function journal() {
  const found = evidence(s)
  const victim = cast[s.victim]
  const scene = rooms[s.scene].name
  const papers = documents(s)
  const tabs = ['Leads', 'Guests', 'Statements', 'House']
  const headings = [
    'Scene notes',
    'Guest register',
    'Witness statements',
    'House papers',
  ]
  const sections = [
    `<p class="assignment">${assignment(s)}</p>
    <p>All ten guests received the same unsigned invitation. ${invitation(s)} ${openingFor(s).cue} The owner’s identity is unknown.</p>
    <div class="entry">${staffPortrait}<div><strong>Mr Pritchard · Dining Room</strong><br>${butlerStatus()}</div>${small('room:' + diningRoom, 'Go to the Dining Room', 'MapPin')}</div>
    ${s.body ? `<p>${report(s).replaceAll('\n', '<br>')}</p>` :
      `<div class="entry first-lead">${icon('Search')}<div>Examine the body in the ${scene} to find out how ${guestName(s, s.victim)} died.</div>${small('room:' + s.scene, 'Go to ' + scene, 'MapPin')}</div>`}
    ${night(s).deaths.map(deathEntry).join('')}
    ${s.spots
      .map((p, i) => {
        if (!found[i] && (s.mode === 0 || (!s.body && !known(s, i)))) return ''
        const r = known(s, i) ? Math.floor(p / 4) : s.body ? locate(s, s.witnesses[i - 1]) : s.scene
        const item = found[i] ? exhibit(s, i) : null
        return `<div class="entry">${item ? clueArt(item) : icon('Search')}
        <div><strong>${item ? item.name + ' · ' + item.detail : lead(s, i)}</strong><br>${item ? finding(s, p) : known(s, i) ? 'Search this spot for evidence.' : s.body ? (deathOf(s, s.witnesses[i - 1]) ? 'Check their belongings.' : 'Ask this guest what they saw.') : 'Check the victim’s belongings for leads.'}</div>
        ${found[i] ? '' : small('room:' + r, 'Go to ' + rooms[r].name, 'MapPin')}</div>`
      })
      .join('')}`,
    `<p>Mr Pritchard recorded the gloves, stair key and stamp each guest borrowed. Each clue reveals one column. Select a name to cross it off or restore it, or a pin to visit.</p>
    <div class="register"><div class="guest"><b>Guest</b>${labels.map((_, i) => '<b>' + (found[i] ? s.truth[i] : 'Clue ' + (i + 1)) + '</b>').join('')}<span></span></div>
    ${s.order
      .map((g) => {
        const struck = s.struck.includes(g)
        const room = locate(s, g)
        const name = guestName(s, g)
        const guest = deathOf(s, g)
          ? `<strong class="warn">† ${name} · Dead</strong>`
          : `<button data-key="strike:${g}" aria-pressed="${struck}">${portrait(g)}${name}</button>`
        return `<div class="guest ${struck ? 'out' : ''}">${guest}
          ${s.traits[g].map((v, i) => `<span>${found[i] ? v : '—'}</span>`).join('')}
          ${small('room:' + room, 'Find ' + name + ' in the ' + rooms[room].name, 'MapPin')}</div>`
      })
      .join('')}</div>`,
    statements(),
    `<p>${archiveHint()}</p>` +
      papers
        .map(
          (p) =>
            `<div class="entry">${icon('FileText')}<div><strong>${roomOf(p)}</strong><br>${finding(s, p)}</div></div>`,
        )
        .join(''),
  ]
  show(
    'journal',
    '',
    'Case journal',
    `<div class="tabs" role="group" aria-label="Journal sections">
      ${tabs.map((v, i) => choice('tab:' + i, v, tab === i)).join('')}
    </div>
    <section class="frontispiece">
      <div class="imprint">Rookwood Hall &nbsp; · &nbsp; Autumn 1931</div>
      <h2>Case journal</h2>
      <div class="photographs" aria-hidden="true"><div class="estate"></div>
        <div class="snapshot">${portrait(s.victim)}</div>
      </div>
      <div class="case-subject"><div class="imprint">First victim</div>
        <strong>${guestName(s, s.victim)}</strong>
        <div>${victim.role}</div>
        <em>${scene} · Found at 11:30 pm</em>
      </div>
      <div class="exhibits"><div class="imprint">Evidence &nbsp; ${found.filter(Boolean).length} / 3</div>
        <div class="samples">${found.map((yes, i) => `<div>${yes ? clueArt(exhibit(s, i)) : '<span>?</span>'}
          ${yes ? s.truth[i] : 'Clue ' + (i + 1)}</div>`).join('')}</div>
      </div>
    </section>
    <section class="journal-leaf">
      <div class="pocket-title">${portrait(s.victim)}<span>Case journal<br><em>${guestName(s, s.victim)} · ${scene}</em></span></div>
      <div class="leaf-title"><h3>${headings[tab]}</h3><time>${time(s)}</time></div>
      <div class="journal-notes" tabindex="0" role="region" aria-label="${headings[tab]}">${sections[tab]}</div>
      <div class="leaf-foot"><span>— &nbsp; ${tab + 1} &nbsp; —</span>${button('accuse', 'Accuse', 'Scale', 'red')}</div>
    </section>`,
    'journal',
  )
}
function accuse() {
  const selectList = (name: string, values: string[], current: number) =>
    `<label class="form-line">${name}<select id="${name}"><option value="-1">Choose the ${name.toLowerCase()}</option>${values.map((v, i) => (v ? `<option value="${i}" ${i === current ? 'selected' : ''}>${v}</option>` : '')).join('')}</select></label>`
  show(
    'accuse',
    'Rookwood Hall · Case № ' + String(data.career.cases + 1).padStart(3, '0'),
    'Your accusation',
    `
    <div class="incident">${portrait(s.victim)}
      <div><small>First victim</small><strong>${guestName(s, s.victim)}</strong></div>
      <div><small>Scene</small>${rooms[s.scene].name} · Found at 11:30 pm</div>
    </div>
    <div class="statement-fields">
    ${selectList(
      'Killer',
      cast.map((_, i) => (i === s.victim || deathOf(s, i) ? '' : guestName(s, i))),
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
    </div>
    ${documents(s).length >= 3 ? `<label class="release"><input type="checkbox" id="publish" ${publish ? 'checked' : ''}> Give the house papers to the Chronicle</label>` : documents(s).length ? '<p class="muted">' + archiveHint() + '</p>' : ''}
    <p class="final-warning">You have one chance. Confirming your accusation ends the case.</p>
    <div class="row">${button('journal', 'Review notes', 'BookOpen')}${button('submit', 'Confirm accusation', 'Scale', 'red')}</div>`,
    'report accusation',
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
  data.previous = previousCase(s)
  delete data.active
  save()
  sound.cue(correct ? 'found' : 'end')
  const unlocked = ranks.slice(s.level + 1, rank(next.xp) + 1)
  const headline = correct
    ? 'Rookwood killer caught'
    : suspect === s.killer
      ? 'Killer named, case unproven'
      : 'Wrongful accusation at Rookwood'
  const killer = cast[s.killer]
  const deaths = night(s).deaths.map((d) => guestName(s, d.guest))
  const verdict = (label: string, pick: string, truth: string) => `
    <div class="verdict-line">
      <dt>${label}</dt>
      <dd>
        ${pick === truth
          ? `<span role="img" aria-label="Correct">${icon('Check')}</span>`
          : `<span class="reader-only">Your answer was </span><del>${pick}</del><span class="reader-only">. Correct answer is </span>`}
        <b>${truth}</b>
      </dd>
    </div>`
  const houseStory = archive
    ? 'The Chronicle traced the dinner orders to a firm of solicitors. Its partners refused to name their client. The owner of Rookwood Hall remains unknown.'
    : documents(s).length
      ? 'The orders stayed in the case file. The identity of the owner remains a mystery.'
      : ''
  show(
    'result',
    '',
    headline,
    `<div class="masthead">
      <div class="engraving" aria-hidden="true"></div>
      <div class="newspaper-name">The Chronicle</div>
      <div class="stamp">${correct ? 'Case solved' : 'Case unsolved'}</div>
    </div>
    <div class="edition"><span>№ ${String(next.cases).padStart(3, '0')}</span>
      <span>Rookwood &nbsp; · &nbsp; Autumn 1931</span><span>Special edition</span></div>
    <h2>${headline}</h2>
    <div class="news-columns">
      <figure>${portrait(s.killer, 3)}
        <figcaption><b>${guestName(s, s.killer)}</b>${killer.role}</figcaption>
      </figure>
      <div class="story">
        <p>${guestName(s, s.killer)} killed ${guestName(s, s.victim)} in the ${rooms[s.scene].name}. ${motives[s.motive][1]}</p>
        <p>${reconstruction(s)}</p>
        <p class="casualties">${deaths.length ? 'Further victims · ' + deaths.join(', ') : 'No one else died before the accusation.'}</p>
      </div>
      <aside class="verdict">
        <h3>Your accusation</h3>
        <dl>${verdict('Killer', guestName(s, suspect), guestName(s, s.killer))}
          ${verdict('Weapon', methods[weapon][0], methods[s.method][0])}
          ${verdict('Motive', motives[reason][0], motives[s.motive][0])}
        </dl>
      </aside>
    </div>
    ${houseStory ? `<div class="house-story"><b>Who owns Rookwood?</b> ${houseStory}</div>` : ''}
    <div class="case-record">
      <div class="score"><span><b>+${reward}</b> Case XP</span><span><b>${next.xp}</b> Career XP</span>
        <span><b>${next.streak}</b> Win streak</span></div>
      ${confession ? '<div>Includes 15 XP for obtaining a confession</div>' : ''}
      ${unlocked.map((u) => `<div class="honour">${icon('Award')} Promoted to ${u[0]} · ${u[2]} unlocked</div>`).join('')}
    </div>
    <div class="row">${button('home', 'Main menu', 'Moon')}${button('again', 'New case', 'Search', 'primary')}</div>`,
    'newspaper',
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
        'The house papers',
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
    case 'butler':
      talkButler(i)
      break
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
      const scroller = veil.querySelector('.journal-notes')!
      const scroll = scroller.scrollTop
      if (s.struck.includes(i)) s.struck = s.struck.filter((v) => v !== i)
      else s.struck.push(i)
      journal()
      veil.querySelector('.journal-notes')!.scrollTop = scroll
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
app.addEventListener('pointermove', (e) => {
  if (!playing || panel === 'pause')
    (e.target as Element).closest('.choices.keyboard')?.classList.remove('keyboard')
})
app.addEventListener('click', (e) => {
  if (travelling || app.inert) return
  const el = (e.target as Element).closest<HTMLButtonElement>('button[data-key]')
  if (!el && playing) return
  sound.start()
  if (!el) return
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
  Array.from(get('pins').children).forEach((n, j) => n.classList.toggle('hover', i === j))
}
get('stage').onpointerleave = () => {
  stage.hover = -1
  Array.from(get('pins').children).forEach((n) => n.classList.remove('hover'))
}
const arrows: Record<string, string> = { arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd' }
window.addEventListener('keydown', (e) => {
  if (app.inert || travelling || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
  const k = e.key.toLowerCase()
  sound.start()
  if (k === 'escape') {
    if (panel) dismiss()
    else if (playing) pause()
    return
  }
  if ((!playing && !panel) || panel === 'pause') {
    const nav = get(panel ? 'veil' : 'menu').querySelector<HTMLElement>('.choices')!
    nav.classList.add('keyboard')
    if (k === 'arrowdown' || k === 'arrowup') {
      e.preventDefault()
      const choices = Array.from(nav.querySelectorAll('button'))
      const current = Math.max(0, choices.indexOf(document.activeElement as HTMLButtonElement))
      const step = k === 'arrowdown' ? 1 : -1
      choices[(current + step + choices.length) % choices.length].focus()
    } else if (k === 'enter' && e.target === document.body) {
      nav.querySelector('button')?.click()
    }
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
let lastMotion = last
function renderFrame(now: number) {
  // Wingbeats and falling droplets need the full display refresh rate.
  if (!playing && prefs.motion) {
    const elapsed = Math.min(0.12, (now - lastMotion) / 1000)
    drawCrows(elapsed)
    drawPuddles(elapsed)
    drawRoses(elapsed)
  }
  lastMotion = now
  if (now - last < (playing && !panel ? 14 : 49)) {
    requestAnimationFrame(renderFrame)
    return
  }
  const dt = Math.min(0.12, (now - last) / 1000)
  last = now
  if (playing) {
    stage.draw(s, dt, !panel && !travelling, prefs.motion)
    positionPins()
  } else {
    if (prefs.motion) {
      drawCoat(dt)
      flickerLamps(now / 1000)
      updateLightning(dt)
    }
    sound.tick(-1, { x: 0, y: 0 }, false, dt)
  }
  requestAnimationFrame(renderFrame)
}
home()
app.classList.toggle('still', !prefs.motion)
void openTitle(app, prefs.motion)
requestAnimationFrame(renderFrame)
