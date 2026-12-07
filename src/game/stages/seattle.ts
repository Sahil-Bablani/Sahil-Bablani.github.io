import type { StageDef } from './types';

/** Chapter 5 · Seattle / Bellevue / Redmond · High-Performance Computing. A rainy Pacific Northwest night that ends at Studio B. */
export const seattle: StageDef = {
  id: 'seattle',
  seed: 425,
  // A stylized route: wet Seattle freeway with the needle on the skyline →
  // the floating bridge across the lake → Bellevue glass towers → firs toward
  // Redmond → Studio B.
  sections: [
    // 0.00–0.20 · Seattle freeway in the rain.
    { length: 90, ground: 'city' },
    { length: 160, curve: 2, hill: 6, ground: 'city' },
    // 0.20–0.43 · Out of the tunnel and across the I-90 floating bridge,
    // over Mercer Island and the East Channel.
    { length: 130, curve: -1, water: 'both' },
    { length: 50, curve: -1 },
    { length: 100, curve: -1, water: 'both' },
    // 0.43–0.64 · Bellevue: glass towers.
    { length: 120, curve: 3, hill: 8, ground: 'city' },
    { length: 140, curve: -2, ground: 'city' },
    // 0.64–0.88 · Through the firs toward Redmond.
    { length: 160, curve: 2, sCurve: true, hill: 12 },
    { length: 140, curve: -3, hill: -8 },
    // 0.88–1.00 · Arriving at Studio B.
    { length: 150 },
  ],
  palette: {
    sky: [
      [0, '#05070e'],
      [0.4, '#0c1422'],
      [0.7, '#18263a'],
      [0.88, '#2c4058'],
      [1, '#5a6e86'],
    ],
    fog: '#1a2636',
    stars: 0,
    sun: { y: 0.36, radius: 11, top: '#d8e4f0', bottom: '#8aa0bc', glow: '#4a6488' },
    road: ['#1e2228', '#1a1e24'],
    rumble: ['#c8ccd4', '#3c7ce0'],
    lane: '#b8c0cc',
    grass: ['#13221c', '#101e18'],
    water: ['#1e3e5a', '#1a3850'],
    sidewalk: ['#3a424c', '#343c46'],
    pavement: ['#181c22', '#15191e'],
    carRim: '#7cb4ff',
    glint: '#9cc8ff',
    horizonGlow: '#4a90e0',
    vignette: 'rgba(2,6,12,0.6)',
  },
  backdrop: [
    { kind: 'clouds', seed: 33, color: '#1c2838', highlight: '#3a4c64', parallax: 0.05, y: 0.18 },
    {
      kind: 'mountains',
      seed: 91,
      color: '#1a2434',
      shade: '#141c2a',
      rim: '#5a7090',
      snow: '#a8b8cc',
      snowLine: 0.72,
      height: 62,
      roughness: 0.5,
      parallax: 0.1,
    },
    {
      kind: 'skyline',
      seed: 95,
      color: '#0c1420',
      shade: '#080e18',
      windows: ['#9cc8ff', '#fff0cc', '#7cb4ff', '#c8e4ff'],
      neon: ['#4a90e0', '#9cc8ff'],
      from: 0.08,
      to: 0.5,
      height: 70,
      parallax: 0.24,
      water: { color: '#0c1a26', glint: '#9cc8ff', height: 8 },
      tower: 'needle',
      towerAt: 0.3,
      neonChance: 0.2,
    },
    {
      kind: 'skyline',
      seed: 99,
      color: '#0a1018',
      shade: '#060a12',
      windows: ['#9cc8ff', '#e8f2ff'],
      neon: ['#4a90e0'],
      from: 0.6,
      to: 0.92,
      height: 54,
      parallax: 0.32,
      tower: 'none',
      neonChance: 0.1,
    },
  ],
  scenery: [
    // Seattle and Bellevue: glass towers, barriers and lamps.
    { sprite: 'glass_a', side: 'both', every: 6, offset: [2.8, 5.5], where: 'city', chance: 0.9 },
    { sprite: 'glass_b', side: 'both', every: 7, offset: [2.2, 4], where: 'city', chance: 0.9 },
    { sprite: 'barrier', side: 'both', every: 2, offset: [1.25, 1.25], where: 'city', to: 0.2 },
    { sprite: 'lamp', side: 'both', every: 7, offset: [1.18, 1.18], where: 'city' },
    { sprite: 'fir', side: 'both', every: 9, offset: [1.4, 2], where: 'city', from: 0.43, chance: 0.6 },
    // The floating bridge: low pontoon edges, lamps, and the parallel deck alongside.
    { sprite: 'barrier', side: 'both', every: 2, offset: [1.25, 1.25], where: 'water' },
    { sprite: 'pontoon_deck', side: 'left', every: 2, offset: [3.2, 3.2], where: 'water' },
    { sprite: 'lamp', side: 'both', every: 10, offset: [1.18, 1.18], where: 'water' },
    { sprite: 'sailboat', side: 'both', every: 30, offset: [5, 10], chance: 0.4, where: 'water' },
    // Toward Redmond: dense firs.
    { sprite: 'fir', side: 'both', every: 2, offset: [1.4, 5], where: 'land', to: 0.85, chance: 0.9 },
    { sprite: 'fir', side: 'both', every: 5, offset: [4.5, 7], where: 'land', from: 0.85, chance: 0.7 },
    { sprite: 'bush', side: 'both', every: 5, offset: [1.2, 1.5], where: 'land', chance: 0.6 },
    { sprite: 'lamp', side: 'left', every: 10, offset: [1.18, 1.18], where: 'land', from: 0.86 },
    { sprite: 'lamp', side: 'right', every: 10, offset: [1.18, 1.18], where: 'land', from: 0.86 },
  ],
  landmarks: [
    { sprite: 'billboard_seattle', at: 0.06, offset: 1.8 },
    { sprite: 'i90_sign', at: 0.14, offset: 1.4 },
    // The tunnel portal opens straight onto the bridge.
    { sprite: 'tunnel_portal', at: 0.205, offset: 0 },
    { sprite: 'sign_mercer', at: 0.29, offset: 1.4 },
    { sprite: 'sign_bellevue', at: 0.4, offset: 1.4 },
    { sprite: 'billboard_title', at: 0.52, offset: -1.7 },
    { sprite: 'sign_redmond', at: 0.68, offset: 1.4 },
    { sprite: 'sign_redmond', at: 0.84, offset: -1.4 },
    { sprite: 'studio_b', at: 0.9, offset: 2.2 },
    // Studio B, straight ahead past the final gate.
    { sprite: 'studio_b', at: 1.02, offset: -1.7 },
  ],
  milestones: [{ id: 'studio-b', at: 0.9 }],
  traffic: {
    count: 14,
    speed: [0.3, 0.56],
    models: ['car_sedan_white', 'car_suv_blue', 'car_hatch_teal', 'car_van_silver', 'car_sedan_red', 'car_suv_blue'],
  },
  particles: { kind: 'rain', density: 70 },
  gateLabels: { start: 'CHAPTER 5 · SEATTLE', milestone: 'STUDIO B', finish: 'THE ROAD CONTINUES' },
};
