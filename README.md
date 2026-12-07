# THE ROAD SO FAR

A developer portfolio you can drive. Visitors take a black luxury coupe through
stylized chapters of my life in a retro, OutRun-style pseudo-3D arcade racer.
A plain, accessible HTML portfolio is always one click (or `#portfolio`) away.

**Status:** vertical slice. Chapter 1 (Vancouver, BC) is playable; chapters 2–6
appear in the portfolio's route list as *coming soon*.

Chapter 1 follows a stylized personal route (not a literal map): it starts at
BC Children's Hospital, crosses a bridge with the downtown skyline ahead, and
reaches the **Home · Robson Street** checkpoint. It then goes through Stanley
Park, past the Brockton Point totem poles, and ends on the open waterfront.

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

The pause menu also has *Skip to next checkpoint*, *Restart*, *View portfolio*,
a reduced-motion toggle, and *Quit to title*.

## Editing the content

**All text and links live in [`src/content/content.ts`](src/content/content.ts).**
Nothing biographical is hard-coded anywhere else.

- Values written as `TODO('...')` are placeholders. They render with a dashed
  **TODO** badge so they're easy to spot. Replace them with real text.
- Links with `href: null` render as disabled *(coming soon)* labels instead of
  dead buttons. Set a URL to enable one.
- `ownerName`, `title`, `tagline`, and `ending` set the title-screen and end copy.
- `chapters` holds the six life chapters: location, title, mood, the story-card
  text for each in-game checkpoint (`milestones`), and the end-of-chapter card.
  The milestone keys must match the `id`s in the stage definition (a unit test
  checks this).
- `portfolio` (`about`, `experience`, `projects`, `education`, `resume`,
  `github`, `linkedin`, `contact`) feeds the portfolio page.
- The résumé link expects a PDF. Put it in `public/` (for example
  `public/resume.pdf`) and set `href: '/resume.pdf'`.

### Adding or tuning a stage

Stages are data. [`src/game/stages/vancouver.ts`](src/game/stages/vancouver.ts)
describes the track (sections of curves and hills), scenery rules, landmarks,
milestone positions, colour palette, parallax backdrop layers, weather, and
traffic. To add a chapter, write a new `StageDef` (types in
[`src/game/stages/types.ts`](src/game/stages/types.ts)), register it in
[`src/game/stages/index.ts`](src/game/stages/index.ts), and set
`playable: true` on the chapter in the content config.

Useful section and scenery options:

- `water: 'left' | 'right' | 'both'` puts water (with a seawall) beside the road. Use `'both'` for bridges and open waterfronts.
- `ground: 'city'` switches the verge to pavement.
- Scenery rules with `where: 'city'` only spawn on city ground. Use them for storefronts and towers.

## Architecture

```
src/
  content/content.ts      all copy, links and placeholders
  game/
    Game.ts               orchestrator: rAF loop, fixed-step sim, state, UI bridge
    gameState.ts          pure state machine (title / playing / paused / story / complete)
    input.ts              keyboard + touch → DriveInput
    vehicle.ts            arcade physics + fixed-step accumulator
    sim.ts                world: track position, traffic, collisions, autopilot, milestones
    road.ts               builds the segment track from stage data
    stages/               stage definitions (data only)
    audio.ts              procedural WebAudio engine/chime, muted by default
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
- particles (petals or rain, set per stage)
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
- Audio is synthesized at runtime with the Web Audio API. There are no
  recorded or licensed music or sound files.
- The pseudo-3D road technique follows Jake Gordon's well-known write-up and
  [javascript-racer](https://github.com/jakesgordon/javascript-racer) (MIT).
  The code here is a fresh TypeScript implementation.
- Fonts: system monospace stack. No web fonts are loaded.
