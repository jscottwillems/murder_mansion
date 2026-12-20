export type Point = { x: number; y: number }
export type ObjectArt = Point & {
  name: string
  path: string
  h: number
  w: number
  sound: string
  frames: number
  searchAdjustment?: number
}
function room<Id extends string>(id: Id, name: string, paint: string, light: string, secret: string, ...items: ObjectArt[]) {
  return {
    id,
    name,
    paint,
    light,
    secret,
    items: items.map((item) => ({
      ...item,
      path: 'decor/sprites/' + (item.path.includes('/') ? '' : id + '/') + item.path + '.png',
    })),
  }
}
function prop(
  name: string,
  path: string,
  x: number,
  y: number,
  w: number,
  h: number,
  sound = 'wood',
  frames = 1,
) {
  return { name, path, x, y, w, h, sound, frames }
}

// One quick and one long search per room keep the average independent of the room and its clues.
export const searchStep = 5
const quickSearch = (...args: Parameters<typeof prop>) => ({ ...prop(...args), searchAdjustment: -searchStep })
const longSearch = (...args: Parameters<typeof prop>) => ({ ...prop(...args), searchAdjustment: searchStep })

// Positions are floor contact points on a 1100 × 600 stage. The first four
// objects in each set can hold evidence. The remaining pieces dress the room.
export const rooms = [
  room(
    'study',
    'Study',
    '#344334',
    'pendant',
    'The solicitor’s instructions to the staff list ten dinner guests. The line for the owner’s name has been cut out with a blade.',
    longSearch('Writing desk', 'partners-desk', 205, 333, 270, 161),
    prop('Fireplace', 'grand-fireplace-animated', 550, 221, 194, 240, 'fire', 4),
    quickSearch('Globe', 'globe', 919, 267, 106, 142, 'metal'),
    prop('Red leather chair', 'leather-armchair', 192, 530, 143, 180, 'cloth'),
    prop('', 'decanter-table', 972, 490, 90, 108),
    prop('', 'suite/rubber-plant', 75, 254, 99, 172),
  ),
  room(
    'gallery',
    'Portrait Gallery',
    '#562332',
    'pendant',
    'A picture framer billed a firm of solicitors for removing a portrait from the gallery before dinner. His instructions were to wrap the painting before taking it out of the house.',
    prop('Marble bust', 'bust-matriarch', 166, 290, 87, 223, 'stone'),
    prop('Manor painting', 'art-north-manor', 550, 186, 123, 158),
    longSearch('Glass case', 'relic-display', 940, 284, 117, 202, 'glass'),
    quickSearch('Red velvet rope', 'velvet-stanchions', 229, 510, 174, 114, 'cloth'),
    prop('', 'art-east-portrait', 350, 181, 103, 142),
    prop('', 'art-west-hunt', 750, 181, 103, 142),
    prop('', 'bust-officer', 945, 547, 74, 192, 'stone'),
  ),
  room(
    'conservatory',
    'Glass Atrium',
    '#16443f',
    'pendant',
    'A florist’s delivery slip calls for ten white carnations, one for each place at dinner. The order was paid for in cash through the village post office.',
    prop('Orchid stand', 'orchid-stand', 162, 276, 106, 176, 'glass'),
    prop('Fountain', 'animated-fountain', 550, 277, 157, 252, 'fountain', 4),
    longSearch('Plant shelves', 'garden-shelf-north-right', 920, 248, 135, 231, 'wood'),
    quickSearch('Garden bench', 'garden-bench', 204, 515, 187, 150, 'metal'),
    prop('', 'kentia-palm-urn', 70, 301, 119, 246),
    prop('', 'potted-monstera', 999, 535, 144, 168),
    prop('', 'garden-shelf-north-left', 270, 227, 112, 194),
  ),
  room(
    'kitchen',
    'Kitchen',
    '#493b2f',
    'bulb',
    'The cook’s orders specify a cold supper for ten. All staff except the butler and the lodge keeper were to leave the grounds by seven.',
    prop('Pan rack', 'cookware-rack', 173, 188, 189, 149, 'metal'),
    longSearch('Iron range', 'range-stove', 550, 298, 204, 204, 'stove'),
    quickSearch('Chopping block', 'butcher-block', 914, 309, 168, 149),
    prop('Pastry table', 'pastry-table', 195, 511, 167, 159),
    prop('', 'provision-crate', 978, 512, 116, 115),
    prop('', 'cellar/stoneware-jugs', 80, 341, 91, 111),
  ),
  room(
    'dining',
    'Dining Room',
    '#632d27',
    'chandelier',
    'A seating plan puts the ten guests around the table in pairs. The head of the table is marked “Leave empty”.',
    prop('Serving trolley', 'serving-trolley', 151, 315, 128, 149, 'metal'),
    longSearch('Banquet table', 'banquet-table-chairs', 550, 308, 423, 208, 'glass'),
    prop('Longcase clock', 'grandfather-clock-v2', 915, 269, 94, 243, 'clock'),
    quickSearch('Drinks tray', 'decanter-stand', 199, 502, 102, 143, 'glass'),
    prop('', 'dining-chair', 970, 534, 92, 180),
    prop('', 'dining-chair', 86, 511, 84, 164),
  ),
  room(
    'ballroom',
    'Ballroom',
    '#4a344e',
    'chandelier',
    'An inventory lists ten sets of gloves, ten stair keys and ten stamps for sealing written statements. A solicitor ordered them a month before the invitations went out.',
    quickSearch('Gramophone', 'gramophone', 161, 280, 112, 168, 'music'),
    longSearch('Grand piano', 'grand-piano', 552, 303, 311, 186, 'piano'),
    prop('Champagne tower', 'champagne-tower', 931, 308, 122, 216, 'glass'),
    prop('Grey settee', 'lavender-settee', 210, 524, 186, 170, 'cloth'),
    prop('', 'potted-palm', 1007, 522, 100, 227),
    prop('', 'music-stand', 296, 266, 68, 141),
  ),
  room(
    'cellar',
    'Wine Cellar',
    '#383a38',
    'bulb',
    'A porter’s receipt records a locked trunk of papers delivered by train yesterday. The sender paid in cash and signed only as “The proprietor of Rookwood Hall”.',
    longSearch('Barrel rack', 'barrel-rack', 164, 321, 183, 208, 'drip'),
    prop('Ironbound chest', 'storage-chest', 550, 303, 194, 142),
    prop('Wine crate', 'wine-crate', 928, 289, 133, 141, 'glass'),
    quickSearch('Stoneware jugs', 'stoneware-jugs', 196, 514, 152, 168, 'stone'),
    prop('', 'barrel-rack', 969, 527, 156, 186),
    prop('', 'iron-lantern', 323, 256, 49, 86),
  ),
  room(
    'library',
    'Library',
    '#263e3a',
    'pendant',
    'The new owner asked a librarian to collect every local newspaper that mentioned the purchase of Rookwood Hall. The delivery address is a solicitor’s office.',
    longSearch('Bookcase', 'bookcase', 166, 259, 114, 230, 'paper'),
    prop('Reading table', 'reading-table', 550, 291, 174, 175, 'paper'),
    quickSearch('Library ladder', 'library-ladder', 916, 285, 107, 212),
    prop('Green armchair', 'reading-chair', 184, 522, 142, 189, 'cloth'),
    prop('', 'bookcase', 271, 251, 106, 222),
    prop('', 'bookcase', 1006, 258, 99, 216),
    prop('', 'book-cart', 973, 527, 126, 166),
  ),
  room(
    'suite',
    'Master Suite',
    '#693949',
    'pendant',
    'The housekeeper copied her final orders before leaving. “Remove my belongings from the bedroom. If anyone asks who bought the house, refer them to my solicitors.”',
    prop('Dressing table', 'vanity-v2', 159, 275, 125, 205, 'glass'),
    longSearch('Carved bed', 'four-poster-bed', 550, 290, 174, 238, 'cloth'),
    quickSearch('Floral screen', 'dressing-screen', 916, 275, 183, 177, 'cloth'),
    prop('Red jewel box', 'jewelry-table', 211, 517, 109, 151, 'metal'),
    prop('', 'chaise-longue', 965, 543, 186, 146),
    prop('', 'rubber-plant', 281, 238, 97, 164),
  ),
]
export const diningRoom = rooms.findIndex((room) => room.id === 'dining')
export const furnishing = (id: number) => rooms[Math.floor(id / 4)].items[id % 4]
export const roomOf = (id: number) => rooms[Math.floor(id / 4)].name
export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y)
