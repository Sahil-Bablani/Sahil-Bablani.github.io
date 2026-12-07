import type { StageDef } from './types';

/** Chapter 1 · Vancouver, BC · Origins. Dusk over the hospital, bridge, Robson Street, Stanley Park and the water. */
export const vancouver: StageDef = {
  id: 'vancouver',
  seed: 604,
  // A stylized personal route, not a literal map:
  // BC Children's Hospital → bridge into downtown → Robson Street (home) →
  // Stanley Park → Brockton Point totem poles → the open waterfront.
  sections: [
    // 0.00–0.17 · Hospital neighbourhood: blossoms and evergreens.
    { length: 90 },
    { length: 120, curve: 2, hill: 10 },
    { length: 80, hill: -15 },
    // 0.17–0.32 · The bridge, rising over the water with downtown ahead.
    { length: 130, curve: -1, hill: 22, water: 'both' },
    { length: 130, hill: -22, water: 'both' },
    // 0.32–0.60 · Downtown and Robson Street.
    { length: 90, curve: 3, hill: 4, ground: 'city' },
    { length: 300, curve: 2, sCurve: true, hill: 8, ground: 'city' },
    { length: 90, curve: -3, hill: -4, ground: 'city' },
    // 0.60–0.78 · Stanley Park: tall cedars close to the road.
    { length: 160, curve: 4, sCurve: true, hill: 18 },
    { length: 140, curve: -3, hill: -12 },
    // 0.78–0.87 · Brockton Point: totem poles on the point, water opening up.
    { length: 150, curve: 2, water: 'left' },
    // 0.87–1.00 · The waterfront, opening up to water on both sides.
    { length: 120, curve: -2, hill: -10, water: 'left' },
    { length: 130, water: 'both' },
  ],
  palette: {
    sky: [
      [0, '#0b0a26'],
      [0.3, '#22184f'],
      [0.55, '#4a2470'],
      [0.75, '#9a3a7c'],
      [0.9, '#e06a73'],
      [1, '#ffae6b'],
    ],
    fog: '#5c2c6e',
    stars: 90,
    sun: { y: 0.98, radius: 46, top: '#ffe08a', bottom: '#ff4f8b', glow: '#ff7aa8' },
    road: ['#3a3552', '#34304b'],
    rumble: ['#e4def2', '#c0284f'],
    lane: '#d9d2ec',
    grass: ['#1d3a3f', '#19333a'],
    water: ['#24336e', '#1f2d63'],
    sidewalk: ['#5f5a78', '#58536f'],
    pavement: ['#2c2846', '#29253f'],
    carRim: '#8a7cc8',
  },
  backdrop: [
    { kind: 'clouds', seed: 11, color: '#7a3e86', highlight: '#f59aa8', parallax: 0.05, y: 0.32 },
    {
      kind: 'mountains',
      seed: 21,
      color: '#5d4a9e',
      shade: '#3f3478',
      rim: '#c59ad8',
      snow: '#e9d9f5',
      snowLine: 0.72,
      height: 92,
      roughness: 0.9,
      parallax: 0.12,
    },
    {
      kind: 'mountains',
      seed: 34,
      color: '#2f2a5e',
      shade: '#241f4a',
      rim: '#8e6fc0',
      height: 58,
      roughness: 0.6,
      parallax: 0.22,
    },
    {
      kind: 'skyline',
      seed: 47,
      color: '#1a1740',
      shade: '#12102e',
      windows: ['#ffd88a', '#ffb4c8', '#9fd0ff', '#ffe9b0'],
      neon: ['#ff4fa3', '#4ff0ff', '#ffd24f'],
      from: 0.08,
      to: 0.46,
      height: 70,
      parallax: 0.34,
      water: { color: '#1d2a62', glint: '#ffb0a0', height: 10 },
    },
  ],
  scenery: [
    // Hospital neighbourhood.
    { sprite: 'blossom', side: 'both', every: 4, offset: [1.4, 2.6], to: 0.16, where: 'land', chance: 0.8 },
    { sprite: 'conifer', side: 'both', every: 5, offset: [2.6, 5], to: 0.16, where: 'land', chance: 0.8 },
    { sprite: 'lamp', side: 'both', every: 16, offset: [1.18, 1.18], to: 0.16, where: 'land' },
    // Bridge: railings, lamps and boats on both sides.
    { sprite: 'railing', side: 'left', every: 2, offset: [1.28, 1.28], where: 'water' },
    { sprite: 'railing', side: 'right', every: 2, offset: [1.28, 1.28], where: 'water' },
    { sprite: 'lamp', side: 'left', every: 14, offset: [1.18, 1.18], where: 'water' },
    { sprite: 'lamp', side: 'right', every: 14, offset: [1.18, 1.18], where: 'water' },
    { sprite: 'sailboat', side: 'both', every: 18, offset: [3.5, 8], chance: 0.8, where: 'water', to: 0.33 },
    { sprite: 'sailboat', side: 'both', every: 12, offset: [3, 9], chance: 0.85, where: 'water', from: 0.86 },
    // Downtown: towers behind storefronts, lamps on the sidewalk.
    { sprite: 'tower_a', side: 'both', every: 7, offset: [3.2, 5.5], where: 'city', chance: 0.9 },
    { sprite: 'tower_b', side: 'both', every: 9, offset: [2.6, 4.2], where: 'city', chance: 0.9 },
    { sprite: 'shop_a', side: 'left', every: 9, offset: [1.35, 1.5], where: 'city' },
    { sprite: 'shop_b', side: 'right', every: 8, offset: [1.35, 1.5], where: 'city' },
    { sprite: 'shop_c', side: 'both', every: 11, offset: [1.35, 1.55], where: 'city' },
    { sprite: 'lamp', side: 'both', every: 6, offset: [1.18, 1.18], where: 'city' },
    { sprite: 'blossom', side: 'both', every: 13, offset: [1.25, 1.3], where: 'city', chance: 0.7 },
    // Stanley Park: dense forest on both sides.
    { sprite: 'cedar', side: 'both', every: 2, offset: [1.5, 4.5], from: 0.6, to: 0.86, where: 'land', chance: 0.9 },
    { sprite: 'conifer', side: 'both', every: 3, offset: [1.4, 3.6], from: 0.6, to: 0.86, where: 'land', chance: 0.9 },
    { sprite: 'bush', side: 'both', every: 5, offset: [1.2, 1.5], from: 0.6, to: 0.86, where: 'land', chance: 0.6 },
    { sprite: 'rock', side: 'both', every: 29, offset: [1.4, 2.2], from: 0.6, where: 'land', chance: 0.6 },
    // Seawall around the point and along the waterfront.
    { sprite: 'cedar', side: 'right', every: 6, offset: [2.4, 6], from: 0.86, to: 0.92, where: 'land', chance: 0.7 },
    { sprite: 'blossom', side: 'right', every: 7, offset: [1.45, 2.6], from: 0.88, where: 'land', chance: 0.8 },
    { sprite: 'lamp', side: 'right', every: 24, offset: [1.18, 1.18], from: 0.86, where: 'land' },
  ],
  landmarks: [
    // Where the road begins (visible from the title screen).
    { sprite: 'hospital', at: 0.012, offset: 1.9 },
    { sprite: 'billboard_welcome', at: 0.33, offset: -1.6 },
    // Robson Street signs leading up to home.
    { sprite: 'sign_robson', at: 0.37, offset: 1.22 },
    { sprite: 'sign_robson', at: 0.44, offset: -1.22 },
    { sprite: 'sign_robson', at: 0.49, offset: 1.22 },
    { sprite: 'sign_stanley', at: 0.605, offset: 1.5 },
    { sprite: 'sign_brockton', at: 0.79, offset: 1.5 },
    // Brockton Point totem poles.
    { sprite: 'totem_a', at: 0.8, offset: 2 },
    { sprite: 'totem_b', at: 0.806, offset: 1.6 },
    { sprite: 'totem_c', at: 0.812, offset: 2.4 },
    { sprite: 'totem_a', at: 0.818, offset: 1.7 },
    { sprite: 'totem_b', at: 0.824, offset: 2.6 },
    { sprite: 'totem_c', at: 0.83, offset: 1.6 },
    { sprite: 'totem_b', at: 0.836, offset: 2.1 },
    { sprite: 'billboard_title', at: 0.93, offset: 1.8 },
    // Bridge portals.
    ...[0.2, 0.25, 0.3].map((at) => ({ sprite: 'bridge_span' as const, at, offset: 0 })),
  ],
  milestones: [{ id: 'home', at: 0.5 }],
  traffic: {
    count: 14,
    speed: [0.3, 0.55],
    models: ['car_sedan_white', 'car_sedan_red', 'car_hatch_teal', 'car_van_silver', 'car_suv_blue'],
  },
  particles: { kind: 'petals', density: 26 },
  gateLabels: { start: 'CHAPTER 1 · VANCOUVER', milestone: 'HOME · ROBSON ST', finish: 'END OF CHAPTER 1' },
};
