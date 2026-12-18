# Murder Mansion · The Rookwood Mysteries

In 1931 you’re assigned to guard Sir Edgar Rooke, the owner of Rookwood Hall. At midnight, one of the ten guests at his masked ball is found dead. Find the killer, weapon and motive before the guests leave at six.

## Play locally

Use Node 22.13+ or Node 24 with npm. From this folder run `npm ci` once, then `npm run dev`. Open the local address Vite prints, normally [localhost port 3001](http://localhost:3001/). A first start packs the artwork and audio. Use `npm run build` for the static site in `dist` and `npm run preview` to serve it.

Click the victim first. Click a furnishing or guest to walk over, or use WASD or arrow keys and E. M opens the travel map. J opens the journal. Escape closes a panel or pauses play. Movement, travel and reviewing statements are free. Personal effects found on the victim open a free question for the guest who recognises them. Once you have a statement and the object from that hiding place, you can show it to the witness for free. Each question shows its cost. At six you can review your notes and deliver a verdict.

Guests change rooms as you spend time investigating. The map shows their current whereabouts. The person you interview stays with you, and the killer cannot attack anyone in your room. If another guest dies, the steward reports the location and the journal records it. Examine later victims for free. If a witness died before giving a statement, look for a note among their belongings. Your accusation concerns the first murder.

In Standard, the scene report names the guests to interview. Choose your own route, follow their statements and compare the evidence with the register yourself. Professional uses more indirect descriptions of hiding places. Express unlocks at Superintendent. Each pair of physical clues still fits at least one innocent. All three together identify one guest. Read the scene report and the threatening letter to interpret the other two parts of your verdict.

### Investigation time

The watch hands show the time at Rookwood Hall. The outer ring counts down to 6 AM and turns red for the last hour. Each room has one quick search, two ordinary searches and one long search. The time depends on the furnishing, so it gives nothing away about what’s hidden there. If you have fewer minutes left than an action normally takes, you can finish it at six for the displayed cost.

| Action | Standard | Professional | Express |
| --- | ---: | ---: | ---: |
| Examine the first victim | 25 min | 35 min | 45 min |
| Search a furnishing | 15–25 min | 25–35 min | 30–40 min |
| Take a statement | 15 min | 25 min | 30 min |
| Press for details | 10 min | 15 min | 20 min |
| Confront a suspect | 30 min | 40 min | 50 min |

### Career

Finish a case to bank XP and archive pages. Three blue pages in one night let you release the archive to the press. After recovering all three clues, ask a suspect about signing for their packet, then challenge them with your evidence. A confession opens a final question about what happened. Open Career to see rank thresholds, permanent advantages and your page collection.

The game saves one active case and your career to this browser’s local storage on this origin. Keep using the same hostname and port to resume. A fresh case replaces the active investigation after confirmation. Opening [practice mode](http://localhost:3001/?practice) skips reading and writing the save. No server accounts or external services are required during play.

## Development

- `npm test` runs deterministic case generation, route, scoring, dialogue and audio checks. `npm run lint` runs strict TypeScript checks. `npm run build` also type-checks.
- `game/case.ts` contains the rules, seeded generator, testimony, time and career. `voices.ts` contains private histories and motive-specific confessions. `witnesses.ts` covers the two murder witnesses, `papers.ts` the schoolmistress’s investigation and `keepsakes.ts` the connections between guests. `house.ts` and `observations.ts` pair artwork and locations with room-specific clues.
- `game/main.ts` handles menus, input, persistence and the game loop. `stage.ts` draws the layered scene and animates the cast. `path.ts` handles walking and collisions.
- `game/night.ts` advances the guests’ schedules one game minute at a time during paid actions. After a 25-minute grace period the killer seeks an isolated guest, waits five uninterrupted game minutes, and can strike with at most one witness. The killer escapes before the map updates and waits 30–44 minutes before hunting again. A confession stops further attacks. The game allows up to four additional deaths in separate rooms and keeps a living alternative suspect for each pair of clues.
- `game/curtain.ts` waits for destination artwork and a rendered frame behind velvet panels. `audio.ts` mixes distance-dependent loops and synthesized cues.
- `game/pack.mjs` uses Sharp to make cached WebP copies of the art under `output/runtime`. Run `npm run assets` after changing source art. The build ships only the assets used by this version. See [art notes](docs/REBUILD_ART.md) for the new paintings.
- The original React and Three.js project remains available in Git at `d05a291`. Its original code, tests, tools and research remain under `src`, `tests`, `scripts` and `docs`. The earlier configuration and README are preserved in `legacy`. Only `game` runs in this edition. The old architecture notes and progress log describe the previous version.
