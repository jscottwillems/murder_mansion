import { guestName, evidence, known, type Run } from './case.ts'
import { night, occupants } from './night.ts'
import { rooms } from './house.ts'
import details from './floorPlan.svg?raw'
import './floorPlan.css'

// Coordinates share the drawing's 1000 × 580 viewBox. Each outline defines
// both the masonry and the clickable area, including projecting window bays.
type RoomPlan = {
  outline: [number, number][]
  label: [number, number]
}
const plan: Record<string, RoomPlan> = {
  study: {
    outline: [
      [140, 212],
      [140, 76],
      [190, 76],
      [212, 54],
      [268, 54],
      [290, 76],
      [340, 76],
      [340, 212],
    ],
    label: [240, 139],
  },
  conservatory: {
    outline: [
      [340, 212],
      [340, 90],
      [397, 33],
      [503, 33],
      [560, 90],
      [560, 212],
    ],
    label: [450, 126],
  },
  library: {
    outline: [
      [560, 212],
      [560, 76],
      [750, 76],
      [750, 212],
    ],
    label: [655, 144],
  },
  suite: {
    outline: [
      [750, 212],
      [750, 54],
      [940, 54],
      [940, 212],
    ],
    label: [845, 133],
  },
  kitchen: {
    outline: [
      [54, 212],
      [282, 212],
      [282, 366],
      [54, 366],
    ],
    label: [168, 289],
  },
  gallery: {
    outline: [
      [282, 212],
      [694, 212],
      [694, 366],
      [282, 366],
    ],
    label: [488, 289],
  },
  ballroom: {
    outline: [
      [694, 212],
      [916, 212],
      [916, 262],
      [964, 310],
      [964, 420],
      [916, 468],
      [916, 522],
      [694, 522],
    ],
    label: [819, 365],
  },
  cellar: {
    outline: [
      [74, 410],
      [282, 410],
      [282, 546],
      [74, 546],
    ],
    label: [178, 478],
  },
  dining: {
    outline: [
      [282, 410],
      [552, 410],
      [552, 522],
      [492, 522],
      [466, 548],
      [368, 548],
      [342, 522],
      [282, 522],
    ],
    label: [417, 476],
  },
}

function geometry({ outline, label: [cx, cy] }: RoomPlan) {
  const xs = outline.map(([x]) => x)
  const ys = outline.map(([, y]) => y)
  const left = Math.min(...xs)
  const top = Math.min(...ys)
  const width = Math.max(...xs) - left
  const height = Math.max(...ys) - top
  const offsetX = (x: number) => ((x - left) / width) * 100 + '%'
  const offsetY = (y: number) => ((y - top) / height) * 100 + '%'
  const clip = outline.map(([x, y]) => offsetX(x) + ' ' + offsetY(y)).join(',')
  return `left:${left / 10}%;top:${top / 5.8}%;width:${width / 10}%;height:${height / 5.8}%;
    clip-path:polygon(${clip});--cx:${offsetX(cx)};--cy:${offsetY(cy)}`
}

export function floorPlan(s: Run, pin: string, search: string) {
  const walls = []
  const buttons = []
  const found = evidence(s)
  // Keep keyboard travel in reading order, independent of saved room indices.
  for (const [id, shape] of Object.entries(plan)) {
    const i = rooms.findIndex((room) => room.id === id)
    const guests = occupants(s, i)
    const here = s.room === i
    const body =
      s.scene === i ? { guest: s.victim, examined: s.body } : night(s).deaths.find((d) => d.room === i)
    const dead = body && !body.examined
    const names = guests.map((g) => guestName(s, g))
    if (body)
      names.push(
        `<span class="deceased" aria-label="${guestName(s, body.guest)}, dead">† ${guestName(s, body.guest)}</span>`,
      )
    const witness =
      s.mode !== 0 &&
      s.body &&
      s.witnesses.some((v, j) => guests.includes(v) && !known(s, j + 1) && !found[j + 1])
    const visited = s.visits.includes(i)
    const status = dead ? 'Victim' : witness ? 'Witness' : here ? 'Here' : visited ? 'Visited' : 'Unvisited'
    const count = s.searched.filter((p) => Math.floor(p / 4) === i).length
    walls.push(`<polygon points="${shape.outline.join(' ')}"/>`)
    buttons.push(`<button data-key="room:${i}" class="room ${visited ? 'visited' : ''}"
        ${here ? 'aria-current="location"' : ''} style="${geometry(shape)}">
      <span class="room-label">
        ${here ? pin : ''}<strong>${rooms[i].name}${id === 'dining' ? ' · Butler' : ''}</strong>
        <span class="roster">${names.join('<br>') || (id === 'dining' ? 'No guests' : 'Empty')}</span>
        <small><span class="${dead || witness ? 'lead' : ''}">${status}</span>
        <span aria-label="${count} of 4 furnishings searched">${search}${count}/4</span></small>
      </span>
    </button>`)
  }
  return `<div class="map">
    <svg class="walls" viewBox="0 0 1000 580" preserveAspectRatio="none" aria-hidden="true">
      ${walls.join('')}
    </svg>
    ${buttons.join('')}${details}
  </div>`
}
