import type { Run } from './case.ts'
import { diningRoom, rooms } from './house.ts'

export const dawn = 6 * 60

export type Death = { guest: number; room: number; minute: number; examined: boolean }

// Favourite haunts, keyed by the guest's permanent cast index.
const haunts = [
  ['study', 'library', 'cellar'],
  ['library', 'gallery', 'study'],
  ['kitchen', 'cellar', 'dining'],
  ['ballroom', 'suite', 'dining'],
  ['study', 'library', 'gallery'],
  ['conservatory', 'kitchen', 'gallery'],
  ['ballroom', 'suite', 'conservatory'],
  ['ballroom', 'gallery', 'dining'],
  ['study', 'library', 'conservatory'],
  ['ballroom', 'conservatory', 'suite'],
]

export function startNight(order: number[], seed: number, elapsed = 0) {
  const state = {
    random: seed ^ 0x68bc21eb,
    location: Array<number>(10).fill(-1),
    previous: Array<number>(10).fill(-1),
    next: Array<number>(10).fill(0),
    deaths: [] as Death[],
    ready: Math.max(25, elapsed),
  }
  // A pre-hunt save resumes with everyone where the old rotation left them.
  order.forEach((g, i) => {
    state.location[g] = (i + order.length - ((Math.floor(elapsed / 120) * 2) % order.length)) % order.length
    state.next[g] = elapsed + 7 + roll(state, 20)
  })
  return state
}

function roll(state: { random: number }, limit: number) {
  state.random = (Math.imul(state.random, 1664525) + 1013904223) >>> 0
  return Math.floor((state.random / 4294967296) * limit)
}

export function night(s: Run) {
  return (s.night ??= startNight(s.order, s.seed, s.elapsed))
}
export const deathOf = (s: Run, g: number) => night(s).deaths.find((d) => d.guest === g)
export const locate = (s: Run, g: number) => night(s).location[g]
export const occupants = (s: Run, room: number) =>
  s.order.filter((g) => locate(s, g) === room && !deathOf(s, g))

const capacity = 3
const sharedMinutes = 5
const maxDeaths = 4

// No death may leave the killer as the sole living match for just two
// clues. For an innocent, matching a pair means differing in one column.
function preservesAlternatives(s: Run, g: number) {
  const mismatch = s.traits[g].findIndex((value, i) => value !== s.truth[i])
  const matchesPair = (id: number) => s.traits[id].every((value, i) => i === mismatch || value === s.truth[i])
  return (
    !matchesPair(g) || s.order.some((id) => id !== g && id !== s.killer && !deathOf(s, id) && matchesPair(id))
  )
}

function move(s: Run, g: number, room: number) {
  const n = night(s)
  n.previous[g] = n.location[g]
  n.location[g] = room
}

function wander(s: Run, g: number, escape = false) {
  const n = night(s)
  const options = rooms
    .map((_, i) => i)
    .filter(
      (r) =>
        r !== locate(s, g) &&
        (!escape || r !== s.room) &&
        occupants(s, r).length < capacity - Number(r === s.scene || n.deaths.some((d) => d.room === r)),
    )
  const fresh = options.filter((r) => r !== n.previous[g])
  const preferred = fresh.filter((r) => haunts[g].includes(rooms[r].id))
  const social = fresh.filter((r) => occupants(s, r).length > 0)
  const choice = roll(n, 10)
  const pool =
    !escape && choice < 5 && preferred.length
      ? preferred
      : !escape && choice < 7 && social.length
        ? social
        : fresh.length
          ? fresh
          : options
  if (pool.length) move(s, g, pool[roll(n, pool.length)])
}

function choosePrey(s: Run) {
  const n = night(s)
  const eligible = s.order.filter((g) => {
    const room = locate(s, g)
    return (
      g !== s.killer &&
      !deathOf(s, g) &&
      room !== s.room &&
      room !== diningRoom &&
      room !== s.scene &&
      preservesAlternatives(s, g) &&
      !n.deaths.some((d) => d.room === room) &&
      occupants(s, room).filter((id) => id !== s.killer).length <= 2
    )
  })
  // Change rooms out of sight. The map must not identify the last person
  // seen alone with the victim as the only possible attacker.
  const elsewhere = eligible.filter((g) => locate(s, g) !== locate(s, s.killer))
  const candidates = elsewhere.length ? elsewhere : eligible
  const alone = candidates.filter((g) => occupants(s, locate(s, g)).length === 1)
  const pool = alone.length ? alone : candidates
  return pool.length ? pool[roll(n, pool.length)] : undefined
}

export function canStrike(s: Run, g: number, minute: number, together: number) {
  const n = night(s)
  const r = locate(s, g)
  return (
    minute >= n.ready &&
    minute < dawn &&
    together >= sharedMinutes &&
    n.deaths.length < maxDeaths &&
    !s.confronted.includes(s.killer) &&
    g !== s.killer &&
    rooms[r] !== undefined &&
    r === locate(s, s.killer) &&
    r !== s.room &&
    r !== diningRoom &&
    r !== s.scene &&
    !n.deaths.some((d) => d.room === r) &&
    !deathOf(s, g) &&
    occupants(s, r).length <= 3 &&
    preservesAlternatives(s, g)
  )
}

// Only paid actions advance the house. Resolve each pursuit privately between
// map snapshots, at the original normal speed of one game minute per second.
export function advanceNight(s: Run, cost: number, interviewing?: number) {
  const n = night(s)
  const end = Math.min(dawn, s.elapsed + cost)
  let hunt: { guest: number; room: number; arrived: number } | undefined
  for (let minute = s.elapsed + 1; minute <= end; minute++) {
    for (const g of s.order) {
      if (minute < n.next[g] || g === interviewing || deathOf(s, g)) continue
      if (g === s.killer && (hunt || s.confronted.includes(g))) continue
      if (g === s.killer && minute >= n.ready && n.deaths.length < maxDeaths) {
        if (end - minute < sharedMinutes) continue
        const guest = choosePrey(s)
        if (guest !== undefined) {
          const room = locate(s, guest)
          if (locate(s, g) !== room) move(s, g, room)
          hunt = { guest, room, arrived: minute }
          continue
        }
      }
      wander(s, g)
      n.next[g] = minute + 16 + roll(n, 20)
    }
    if (!hunt) continue
    const { guest, room, arrived } = hunt
    if (locate(s, guest) !== room || locate(s, s.killer) !== room) {
      hunt = undefined
      n.next[s.killer] = minute + 6
    } else if (canStrike(s, guest, minute, minute - arrived)) {
      n.deaths.push({ guest, room, minute, examined: false })
      n.ready = minute + 30 + roll(n, 15)
      wander(s, s.killer, true)
      n.next[s.killer] = minute + 16 + roll(n, 20)
      hunt = undefined
    }
  }
  s.elapsed = end
}
