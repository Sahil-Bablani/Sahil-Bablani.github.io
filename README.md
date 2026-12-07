# THE ROAD SO FAR

A developer portfolio you can drive. Visitors take a black luxury coupe through
stylized chapters of my life in a retro, OutRun-style pseudo-3D arcade racer.
A plain, accessible HTML portfolio is always one click (or `#portfolio`) away.

**Status:** all five chapters are playable as one continuous drive. A full
run takes about 2:15 at full throttle and about 2:50 on cruise control. Each
chapter fades into the next and carries the car's speed across. The pause
menu can jump to any chapter.

| # | Chapter | Route (stylized, not a literal map) | Mood | Soundtrack |
| --- | --- | --- | --- | --- |
| 1 | Vancouver, BC | BC Children's Hospital → bridge and downtown reveal → **Home · Robson Street** → Stanley Park and the Brockton Point totem poles → waterfront | cool blue-purple dusk, petals | *Harbour Lights* (A-minor synthwave) |
| 2 | Toronto, ON | lakeshore with the tower on the skyline → downtown condos and streetcars → lakeshore | dark teal and gold winter night, snow | *Lakeshore After Midnight* (slow half-time, F minor) |
| 3 | Suffolk County & Stony Brook, NY | suburbs → past the Stony Brook campus (ACCESS DENIED, GPS recalculating) and its hilltop hospital → farmland → dunes → Montauk Point lighthouse | warm golden-hour Americana, leaves | *Out East* (warm G major) |
| 4 | Boise, ID | downtown → up Capitol Blvd with the Idaho State Capitol dead ahead → the left turn → high desert → Micron headquarters | wide-open sunny afternoon, dust | *Capitol Blvd* (driving D major) |
| 5 | Seattle / Bellevue / Redmond | wet freeway with the needle on the skyline → tunnel portal onto the I-90 floating bridge, over Mercer Island → Bellevue towers → firs → Studio B | rainy Pacific Northwest night | *Studio B* (reflective electronica, C major) |

Landmarks are original, stylized pixel art. There are no real logos or
trademarks.

## Quick start

Requires Node 18.18+ (tested on Node 20).

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Vitest)
npm run typecheck
npm run build      # production build in dist/
npm run preview    # serve the production build
```

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Accelerate / brake | `W` `S` or `↑` `↓` | GAS / BRK |
| Steer | `A` `D` or `←` `→` | ◀ ▶ |
| Cruise control (auto-drive) | `C` | AUTO (on by default on touch devices) |
| Fast-forward | `F` | Pause menu |
| Sound on/off (muted by default) | `M` | Pause menu |
| Pause menu / close story card | `Esc` | ❚❚ button |
| Start / continue | `Enter` | tap |

The pause menu also has *Skip to next checkpoint*, *Restart*, chapter select
(1–5), *View portfolio*, a reduced-motion toggle, and *Quit to title*.

## Editing the content

**All text and links live in [`src/content/content.ts`](src/content/content.ts).**
Nothing biographical is hard-coded anywhere else.

- Optional fields (experience `dates`/`summary`/`highlights`, education
  `location`/`dates`, `portfolio.resume`, …) can be left out. The UI renders
  nothing for them: no empty labels, dashes or "coming soon" text.
- Links with `href: null` are hidden entirely, so there are never dead buttons.
- `TODO('...')` marks unfinished text while editing. It shows a dashed **TODO**
  badge, and `src/content/content.test.ts` fails if any TODO (or empty string) is
  left in the content.
- `ownerName`, `title`, `tagline`, and `ending` set the title-screen and end copy.
- `chapters` holds the life chapters: location, title, mood, the story-card
  text for each in-game checkpoint (`milestones`), and the end-of-chapter card.
  The milestone keys must match the `id`s in the stage definition (a unit test
  checks this). An optional `detour` adds a HUD beat by chapter progress (the
  Long Island chapter uses it for the Stony Brook *ACCESS DENIED → RECALCULATING
  ROUTE* moment).
- `portfolio` (`about`, `experience`, `projects`, `education`, `resume`,
  `github`, `linkedin`, `contact`) feeds the portfolio page.
- The résumé link is hidden until you add one: put a PDF in `public/` (for
  example `public/resume.pdf`) and set `resume: { label: 'Résumé', href: '/resume.pdf' }`.

### Adding or tuning a stage

Stages are data. Each file in [`src/game/stages/`](src/game/stages/) (for example
[`vancouver.ts`](src/game/stages/vancouver.ts)) describes the track (sections of curves and hills), scenery rules, landmarks,
milestone positions, colour palette, parallax backdrop layers, weather, and
traffic. To add a chapter, write a new `StageDef` (types in
[`src/game/stages/types.ts`](src/game/stages/types.ts)), register it in
`STAGE_ORDER` in [`src/game/stages/index.ts`](src/game/stages/index.ts) (the
driving order), add a soundtrack at the same index in
[`src/game/soundtracks.ts`](src/game/soundtracks.ts), and set `playable: true`
on the chapter in the content config.

Useful section and scenery options:

- `water: 'left' | 'right' | 'both'` puts water (with a seawall) beside the road. Use `'both'` for bridges and open waterfronts.
- `ground: 'city'` switches the verge to pavement.
- Scenery rules with `where: 'city'` only spawn on city ground. Use them for storefronts and towers.

## Architecture

```
src/
  content/content.ts      all copy and links
  game/
    Game.ts               orchestrator: rAF loop, fixed-step sim, state, UI bridge
    gameState.ts          pure state machine (title / playing / paused / story / complete)
    input.ts              keyboard + touch → DriveInput
    vehicle.ts            arcade physics + fixed-step accumulator
    sim.ts                world: track position, traffic, collisions, autopilot, milestones
    road.ts               builds the segment track from stage data
    stages/               stage definitions (data only)
    audio.ts              procedural WebAudio engine, chime and music sequencer
                          (crossfades between chapters), muted by default
    soundtracks.ts        the five original chapter soundtracks, as data
    render/               Canvas 2D pseudo-3D renderer, backdrops, pixel-art sprites
  ui/                     React: title screen, HUD, story cards, pause menu,
                          touch controls, portfolio
  styles/global.css
```

The simulation runs at a fixed 120 Hz step, separate from the display refresh
rate, so driving feels the same at 30, 60, or 144 fps (covered by a test).
React only handles the UI. The canvas is driven directly, and the HUD updates
through refs at about 30 Hz.

### Why Canvas 2D (and not WebGL)

The look is low-resolution pixel art: a 480×270 internal canvas scaled up
with `image-rendering: pixelated`. At that size Canvas 2D is fast everywhere,
needs no dependencies or shaders, and is simple to debug. The "modern" effects
are cheap 2D tricks:

- a quarter-resolution glow buffer composited additively (bloom)
- distance fog
- particles (petals, rain, snow, leaves or dust, set per stage)
- a vignette and CSS scanlines

WebGL would only be worth it for heavier post-processing later.

### Accessibility and fallbacks

- **Portfolio:** semantic HTML with a skip link, keyboard navigation, and Escape to close. It opens from the title screen, the pause menu, the end card, or the `#portfolio` URL.
- **Reduced motion:** `prefers-reduced-motion` (or the pause-menu toggle) removes camera sway, screen shake, car bounce, and animated UI.
- **No renderer:** if the canvas can't start, or the renderer throws, the site shows the portfolio with a short notice. `<noscript>` users get a text message.
- **Touch devices:** on-screen controls, with cruise control on by default.
- **Hidden tab:** the game pauses when the tab is hidden.

## Deployment (GitHub Pages)

The build uses base path `/` and targets **https://sahil-bablani.github.io**.
For that URL, rename the repository to `Sahil-Bablani.github.io`. A project
repo would instead need `base: '/personal-website/'` in `vite.config.ts`.

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds, tests, and
deploys `dist/`. It only runs **manually** (`workflow_dispatch`). To use it:

1. Go to Settings → Pages → Source and choose **GitHub Actions**.
2. Run the workflow from the Actions tab.
3. Optionally add a `push` trigger for automatic deploys.

## Credits

- All pixel art (car, trees, buildings, signs, backdrops) is original and drawn
  in code ([`src/game/render/spriteArt.ts`](src/game/render/spriteArt.ts),
  [`backdrop.ts`](src/game/render/backdrop.ts)). The car is an original design
  inspired by large two-door luxury coupes. It has no manufacturer logos or
  badges.
- Landmarks (hospital, bridge, Robson Street shops, park signs) are simplified
  impressions. The totem poles are generic, stylized pixel art made as a
  respectful nod to Brockton Point. They do not reproduce any specific pole
  or its designs.
- Other chapter landmarks are also generic impressions: the lakeshore tower,
  Stony Brook campus and hospital towers, Montauk lighthouse, the Idaho State
  Capitol, the I-90 tunnel portal and floating bridge, the Micron campus, and
  the Studio B building. They are original pixel-art interpretations of each
  silhouette, drawn from public reference descriptions, not copied images. The
  tunnel's relief panels use generic geometric patterns. They carry text labels and public highway markers only, never logos. Toronto's
  palette is a dark teal-and-gold *mood* and uses no logos or other marks.
- Audio is synthesized at runtime with the Web Audio API. The five chapter
  soundtracks are original chord progressions and patterns written for this
  project ([`soundtracks.ts`](src/game/soundtracks.ts)). There are no
  recorded, sampled or licensed music or sound files.
- The pseudo-3D road technique follows Jake Gordon's well-known write-up and
  [javascript-racer](https://github.com/jakesgordon/javascript-racer) (MIT).
  The code here is a fresh TypeScript implementation.
- Fonts: system monospace stack. No web fonts are loaded.
