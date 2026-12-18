import { rooms, distance, type Point } from './house.ts'

export function open(room: number, p: Point) {
  return (
    p.x >= 45 &&
    p.x <= 1055 &&
    p.y >= 235 &&
    p.y <= 574 &&
    !rooms[room].items.some(
      (a) => Math.abs(a.x - p.x) < a.w * 0.42 + 14 && p.y > a.y - Math.min(68, a.h * 0.35) && p.y < a.y + 14,
    )
  )
}
// Find the reachable floor point nearest the requested spot, including when
// clicking solid furniture. Each step is small enough to respect its footprint.
export function route(room: number, from: Point, to: Point) {
  const nodes = [{ ...from, parent: -1 }]
  const seen = new Set([0])
  let best = 0
  for (let i = 0; i < nodes.length; i++) {
    const p = nodes[i]
    if (distance(p, to) < distance(nodes[best], to)) best = i
    if (distance(p, to) < 11) break
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, -1],
      [-1, 1],
      [1, -1],
    ]) {
      const x = p.x + 16 * dx,
        y = p.y + 16 * dy
      const code = Math.round(x - from.x) + 2048 * Math.round(y - from.y)
      if (seen.has(code) || !open(room, { x, y })) continue
      nodes.push({ x, y, parent: i })
      seen.add(code)
    }
  }
  const result: Point[] = []
  while (best > 0) {
    result.push(nodes[best])
    best = nodes[best].parent
  }
  return result.reverse()
}
