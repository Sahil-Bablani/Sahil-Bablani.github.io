import type { StageDef } from './types';

/** Chapter 3 · Suffolk County, Long Island, NY. Golden-hour suburbs, past Stony Brook, out east to the Montauk Lighthouse. */
export const longIsland: StageDef = {
  id: 'long-island',
  seed: 631,
  // A stylized route: tree-lined suburban roads → past the Stony Brook campus →
  // farm country out east → the dunes, ending at the lighthouse on the point.
  sections: [
    // 0.00–0.29 · Suburban roads: colonial houses, maples, picket fences.
    { length: 90 },
    { length: 140, curve: 2, hill: 10 },
    { length: 150, curve: -3, sCurve: true, hill: -8 },
    // 0.29–0.51 · Past the Stony Brook campus.
    { length: 160, curve: 1, hill: 6 },
    { length: 120, curve: -2, hill: -6 },
    // 0.51–0.72 · Farm country out east.
    { length: 160, curve: 3, sCurve: true, hill: 12 },
    { length: 120, hill: -10 },
    // 0.72–1.00 · The dunes and the ocean, out to the lighthouse.
    { length: 150, curve: -2, water: 'right' },
    { length: 130, curve: 1, hill: 4, water: 'right' },
    { length: 80, water: 'right' },
  ],
  palette: {
    sky: [
      [0, '#3a4a8a'],
      [0.35, '#7a6aa6'],
      [0.6, '#d8907e'],
      [0.82, '#ffbe7a'],
      [1, '#ffe4a6'],
    ],
    fog: '#d0966e',
    stars: 0,
    sun: { y: 0.9, radius: 40, top: '#fff4b8', bottom: '#ff8a4f', glow: '#ffb070' },
    road: ['#4c464a', '#463f44'],
    rumble: ['#f2ecdc', '#b8322c'],
    lane: '#f2e8c8',
    grass: ['#6a7a2e', '#62712a'],
    water: ['#3a72a4', '#346a9a'],
    sidewalk: ['#d8be92', '#ccb286'],
    pavement: ['#6a6058', '#625850'],
    carRim: '#f0a878',
    glint: '#fff2c0',
    horizonGlow: '#ffb070',
    vignette: 'rgba(48,18,6,0.42)',
  },
  backdrop: [
    { kind: 'clouds', seed: 13, color: '#e6987e', highlight: '#fff0c0', parallax: 0.05, y: 0.34 },
    {
      kind: 'mountains',
      seed: 63,
      color: '#8a7a6a',
      shade: '#6e5e56',
      rim: '#ffd8a0',
      height: 26,
      roughness: 0.3,
      parallax: 0.14,
    },
    {
      kind: 'mountains',
      seed: 66,
      color: '#5a5a2a',
      shade: '#4a4a22',
      rim: '#e8b860',
      height: 20,
      roughness: 0.75,
      parallax: 0.24,
    },
  ],
  scenery: [
    // Suburbs.
    { sprite: 'house_a', side: 'left', every: 9, offset: [1.9, 2.4], to: 0.29, where: 'land' },
    { sprite: 'house_b', side: 'right', every: 8, offset: [1.9, 2.4], to: 0.29, where: 'land' },
    { sprite: 'house_c', side: 'both', every: 13, offset: [2.6, 3.4], to: 0.29, where: 'land' },
    { sprite: 'fence', side: 'both', every: 2, offset: [1.4, 1.4], to: 0.29, where: 'land', chance: 0.85 },
    { sprite: 'maple_orange', side: 'both', every: 4, offset: [1.3, 1.6], to: 0.72, where: 'land', chance: 0.8 },
    { sprite: 'maple_red', side: 'both', every: 5, offset: [3, 5.5], to: 0.72, where: 'land', chance: 0.8 },
    { sprite: 'pole', side: 'right', every: 11, offset: [1.2, 1.2], to: 0.72, where: 'land' },
    // Campus.
    { sprite: 'campus_hall', side: 'both', every: 16, offset: [2.4, 3.2], from: 0.3, to: 0.5, where: 'land' },
    { sprite: 'lamp', side: 'both', every: 8, offset: [1.18, 1.18], from: 0.3, to: 0.5 },
    { sprite: 'conifer', side: 'both', every: 6, offset: [3.6, 6], from: 0.3, to: 0.72, where: 'land', chance: 0.7 },
    // Farm country.
    { sprite: 'barn', side: 'left', every: 45, offset: [3, 4], from: 0.53, to: 0.7, where: 'land' },
    { sprite: 'fence', side: 'both', every: 2, offset: [1.4, 1.4], from: 0.52, to: 0.72, where: 'land', chance: 0.9 },
    // Dunes and beach.
    { sprite: 'dune_grass', side: 'both', every: 2, offset: [1.3, 3.2], from: 0.72, where: 'land', chance: 0.8 },
    { sprite: 'dune_grass', side: 'right', every: 3, offset: [1.28, 1.6], from: 0.72, where: 'water', chance: 0.8 },
    { sprite: 'fence', side: 'left', every: 2, offset: [1.35, 1.35], from: 0.72, where: 'land', chance: 0.7 },
    { sprite: 'pole', side: 'left', every: 13, offset: [1.2, 1.2], from: 0.72, where: 'land' },
    { sprite: 'sailboat', side: 'right', every: 16, offset: [3.5, 9], from: 0.72, where: 'water', chance: 0.8 },
  ],
  landmarks: [
    { sprite: 'billboard_li', at: 0.03, offset: 1.9 },
    { sprite: 'flagpole', at: 0.1, offset: 1.3 },
    { sprite: 'diner', at: 0.2, offset: -1.7 },
    { sprite: 'flagpole', at: 0.206, offset: -1.28 },
    { sprite: 'sign_stony_brook', at: 0.31, offset: -1.5 },
    // The hilltop hospital towers over campus as you pass.
    { sprite: 'sbu_hospital', at: 0.38, offset: -5 },
    { sprite: 'flagpole', at: 0.4, offset: -1.3 },
    // The detour: an ACCESS DENIED gate at the campus entrance; the road carries on east.
    { sprite: 'access_denied', at: 0.385, offset: 1.4 },
    { sprite: 'campus_hall', at: 0.43, offset: 1.9 },
    { sprite: 'barn', at: 0.6, offset: 2.6 },
    { sprite: 'flagpole', at: 0.62, offset: 1.4 },
    { sprite: 'sign_montauk', at: 0.74, offset: -1.5 },
    { sprite: 'sign_montauk', at: 0.88, offset: -1.5 },
    // The lighthouse on the point, just beyond the final gate.
    { sprite: 'lighthouse', at: 1.03, offset: 1.9 },
  ],
  milestones: [{ id: 'stony-brook', at: 0.42 }],
  traffic: {
    count: 12,
    speed: [0.3, 0.55],
    models: ['car_wagon', 'car_sedan_white', 'car_sedan_red', 'car_suv_blue', 'car_wagon', 'car_van_silver'],
  },
  particles: { kind: 'leaves', density: 22 },
  gateLabels: { start: 'CHAPTER 3 · LONG ISLAND', milestone: 'STONY BROOK', finish: 'MONTAUK POINT' },
};
