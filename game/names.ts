// Keep the original cast's first names in reserve for repairing older saves.
export const givenNames = {
  male: [
    'Albert', 'Arthur', 'Bernard', 'Charles', 'Clive', 'Edmund', 'Frank', 'Frederick',
    'George', 'Henry', 'Hugh', 'Jasper', 'Leonard', 'Lionel', 'Louis', 'Martin',
    'Miles', 'Oscar', 'Percy', 'Ralph', 'Richard', 'Rupert', 'Victor', 'Walter',
  ],
  female: [
    'Agnes', 'Alice', 'Beatrice', 'Celia', 'Daphne', 'Dora', 'Edith', 'Elsie',
    'Eleanor', 'Flora', 'Grace', 'Helen', 'Ida', 'Jane', 'Lily', 'Lucy',
    'Mabel', 'Maud', 'Nora', 'Pearl', 'Ruby', 'Stella', 'Vera', 'Violet',
  ],
}
const family = [
  'Abbott', 'Archer', 'Barlow', 'Baxter', 'Blake', 'Blythe', 'Bowen', 'Brooks',
  'Clarke', 'Cole', 'Dale', 'Dean', 'Doyle', 'Drake', 'Dunn', 'Evans',
  'Field', 'Frost', 'Gibbs', 'Grant', 'Hale', 'Hardy', 'Hayes', 'Hill',
  'Keane', 'Kerr', 'Lane', 'Marsh', 'Moore', 'Nash', 'Price', 'Quinn',
  'Ray', 'Shaw', 'Stone', 'Swift', 'Vance', 'Walsh', 'Wells', 'York',
]

export type NamePool = keyof typeof givenNames

// Draw without replacement so first names and forms like "Dr Shaw" are unambiguous.
export function drawNames(pools: NamePool[], previous: string[] = [], pick: (size: number) => number) {
  const used = new Set(previous.flatMap((name) => name.split(' ')))
  const available = (names: string[]) => names.filter((name) => !used.has(name))
  const first = { male: available(givenNames.male), female: available(givenNames.female) }
  const last = available(family)
  const draw = (names: string[]) => names.splice(pick(names.length), 1)[0]
  return pools.map((pool) => draw(first[pool]) + ' ' + draw(last))
}
