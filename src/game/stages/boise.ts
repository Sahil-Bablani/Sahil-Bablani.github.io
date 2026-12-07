import type { StageDef } from './types';

/** Chapter 4 · Boise, ID · Micron Internship. A warm, wide-open afternoon: downtown, up Capitol Blvd, left, and out to Micron. */
export const boise: StageDef = {
  id: 'boise',
  seed: 208,
  // A stylized route: downtown brick blocks → straight up Capitol Blvd with the
  // capitol ahead → the left turn → open high desert → the Micron headquarters.
  sections: [
    // 0.00–0.18 · Downtown Boise.
    { length: 90, ground: 'city' },
    { length: 150, curve: 1, hill: 4, ground: 'city' },
    // 0.18–0.32 · Straight up Capitol Blvd, the dome dead ahead.
    { length: 180, hill: 8, ground: 'city' },
    // 0.32–0.49 · The left turn, out of town.
    { length: 90, curve: -6 },
    { length: 130, curve: -2, hill: 10 },
    // 0.49–0.88 · Wide-open high desert under a big sky.
    { length: 200, curve: 2, sCurve: true, hill: 16 },
    { length: 160, curve: -3, hill: -10 },
    { length: 140, curve: 1 },
    // 0.88–1.00 · Arriving at the Micron headquarters.
    { length: 160 },
  ],
  palette: {
    sky: [
      [0, '#3a74c4'],
      [0.45, '#74aade'],
      [0.75, '#bcd4d8'],
      [0.9, '#f0d8a4'],
      [1, '#ffd08a'],
    ],
    fog: '#dccaa6',
    stars: 0,
    sun: { y: 0.5, radius: 24, top: '#fffbe6', bottom: '#ffd27a', glow: '#ffe2a0' },
    road: ['#5c585a', '#555153'],
    rumble: ['#f4f0e8', '#d8a030'],
    lane: '#fff4d0',
    grass: ['#a8a258', '#9c964e'],
    water: ['#3a6a9a', '#346290'],
    sidewalk: ['#c0b098', '#b4a48c'],
    pavement: ['#8e8274', '#867a6c'],
    carRim: '#e0c8a0',
    glint: '#ffffff',
    horizonGlow: '#ffd890',
    vignette: 'rgba(40,24,8,0.32)',
  },
  backdrop: [
    { kind: 'clouds', seed: 14, color: '#f0ece4', highlight: '#ffffff', parallax: 0.05, y: 0.22 },
    {
      kind: 'mountains',
      seed: 71,
      color: '#a8906c',
      shade: '#8a7458',
      rim: '#f4dcaa',
      snow: '#f4f0e8',
      snowLine: 0.85,
      height: 54,
      roughness: 0.45,
      parallax: 0.12,
    },
    {
      kind: 'skyline',
      seed: 74,
      color: '#8a7a68',
      shade: '#6e6052',
      windows: ['#fff0cc', '#e8d4a8'],
      neon: ['#ffd24f'],
      from: 0.06,
      to: 0.3,
      height: 34,
      parallax: 0.2,
      tower: 'dome',
      towerAt: 0.5,
      neonChance: 0,
    },
    {
      kind: 'mountains',
      seed: 77,
      color: '#8a7650',
      shade: '#74623e',
      rim: '#e8c888',
      height: 24,
      roughness: 0.6,
      parallax: 0.26,
    },
  ],
  scenery: [
    // Downtown: brick storefronts and street trees.
    { sprite: 'shop_bo_a', side: 'left', every: 8, offset: [1.35, 1.5], where: 'city' },
    { sprite: 'shop_bo_b', side: 'right', every: 9, offset: [1.35, 1.5], where: 'city' },
    { sprite: 'cottonwood', side: 'both', every: 7, offset: [1.25, 1.3], where: 'city', chance: 0.8 },
    { sprite: 'lamp', side: 'both', every: 8, offset: [1.18, 1.18], where: 'city' },
    { sprite: 'tower_a', side: 'both', every: 14, offset: [3.2, 5], where: 'city', to: 0.18, chance: 0.6 },
    // Out of town: sagebrush, cottonwoods, power lines and farm buildings.
    { sprite: 'sage', side: 'both', every: 2, offset: [1.3, 6], where: 'land', chance: 0.85 },
    { sprite: 'cottonwood', side: 'both', every: 9, offset: [2, 5.5], where: 'land', to: 0.86, chance: 0.75 },
    { sprite: 'pole', side: 'right', every: 10, offset: [1.25, 1.25], where: 'land', to: 0.86 },
    { sprite: 'fence', side: 'left', every: 2, offset: [1.4, 1.4], where: 'land', from: 0.5, to: 0.86, chance: 0.8 },
    { sprite: 'silo', side: 'left', every: 60, offset: [3, 4.5], where: 'land', from: 0.5, to: 0.84 },
    { sprite: 'rock', side: 'both', every: 23, offset: [1.6, 3], where: 'land', chance: 0.6 },
    // The campus: lamps and young trees along the approach.
    { sprite: 'lamp', side: 'both', every: 8, offset: [1.18, 1.18], from: 0.86 },
    { sprite: 'bush', side: 'both', every: 4, offset: [1.25, 1.6], from: 0.86, chance: 0.7 },
  ],
  landmarks: [
    { sprite: 'billboard_boise', at: 0.04, offset: 1.9 },
    { sprite: 'sign_capitol', at: 0.19, offset: 1.22 },
    { sprite: 'sign_capitol', at: 0.26, offset: -1.22 },
    { sprite: 'sign_micron', at: 0.29, offset: -1.35 },
    // The capitol, straight ahead at the top of the boulevard where the road turns left.
    { sprite: 'capitol', at: 0.345, offset: 2.4 },
    { sprite: 'water_tower', at: 0.6, offset: -2.8 },
    { sprite: 'barn', at: 0.7, offset: 3 },
    { sprite: 'sign_micron', at: 0.82, offset: 1.35 },
    { sprite: 'tech_campus', at: 0.9, offset: -2.4 },
    // The headquarters, just past the final gate.
    { sprite: 'tech_campus', at: 1.03, offset: 1.9 },
  ],
  milestones: [{ id: 'micron', at: 0.9 }],
  traffic: {
    count: 12,
    speed: [0.32, 0.58],
    models: ['car_pickup', 'car_sedan_white', 'car_suv_blue', 'car_pickup', 'car_van_silver', 'car_sedan_red'],
  },
  particles: { kind: 'dust', density: 18 },
  gateLabels: { start: 'CHAPTER 4 · BOISE', milestone: 'MICRON', finish: 'END OF CHAPTER 4' },
};
