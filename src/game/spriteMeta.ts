import { SPRITE_SCALE } from './constants';

/**
 * Sprite metadata shared by the simulation (collision widths) and the renderer.
 * Pixel art itself is generated in render/spriteArt.ts.
 */
export type SpriteId =
  | 'conifer'
  | 'cedar'
  | 'blossom'
  | 'bush'
  | 'rock'
  | 'lamp'
  | 'railing'
  | 'sailboat'
  | 'billboard_welcome'
  | 'billboard_title'
  | 'hospital'
  | 'bridge_span'
  | 'shop_a'
  | 'shop_b'
  | 'shop_c'
  | 'tower_a'
  | 'tower_b'
  | 'sign_robson'
  | 'sign_stanley'
  | 'sign_brockton'
  | 'totem_a'
  | 'totem_b'
  | 'totem_c'
  | 'gate_start'
  | 'gate_milestone'
  | 'gate_finish'
  | 'car_sedan_white'
  | 'car_sedan_red'
  | 'car_hatch_teal'
  | 'car_van_silver'
  | 'car_suv_blue'
  // Shared scenery for later chapters.
  | 'fir'
  | 'pine_to'
  | 'maple_orange'
  | 'maple_red'
  | 'cottonwood'
  | 'sage'
  | 'pole'
  | 'fence'
  | 'dune_grass'
  | 'barrier'
  // Toronto.
  | 'condo_a'
  | 'condo_b'
  | 'shop_to_a'
  | 'shop_to_b'
  | 'sign_toronto'
  | 'sign_lakeshore'
  | 'billboard_toronto'
  | 'car_streetcar'
  // Long Island.
  | 'house_a'
  | 'house_b'
  | 'house_c'
  | 'barn'
  | 'diner'
  | 'flagpole'
  | 'campus_hall'
  | 'sign_stony_brook'
  | 'lighthouse'
  | 'sign_montauk'
  | 'billboard_li'
  | 'car_wagon'
  // Boise.
  | 'shop_bo_a'
  | 'shop_bo_b'
  | 'sign_capitol'
  | 'capitol'
  | 'sbu_hospital'
  | 'access_denied'
  | 'tunnel_portal'
  | 'pontoon_deck'
  | 'i90_sign'
  | 'sign_mercer'
  | 'water_tower'
  | 'silo'
  | 'sign_micron'
  | 'tech_campus'
  | 'billboard_boise'
  | 'car_pickup'
  // Seattle / Bellevue / Redmond.
  | 'glass_a'
  | 'glass_b'
  | 'sign_bellevue'
  | 'sign_redmond'
  | 'studio_b'
  | 'billboard_seattle';

export interface SpriteMeta {
  /** Native pixel size of the art. */
  w: number;
  h: number;
  /** World-size multiplier relative to the player car's pixel scale. */
  scale: number;
  collide: boolean;
}

export const SPRITE_META: Record<SpriteId, SpriteMeta> = {
  conifer: { w: 56, h: 112, scale: 3.2, collide: true },
  cedar: { w: 48, h: 128, scale: 3.4, collide: true },
  blossom: { w: 72, h: 80, scale: 2.6, collide: true },
  bush: { w: 40, h: 20, scale: 2.2, collide: false },
  rock: { w: 36, h: 20, scale: 2.2, collide: true },
  lamp: { w: 24, h: 96, scale: 2.4, collide: true },
  railing: { w: 48, h: 12, scale: 2.4, collide: false },
  sailboat: { w: 40, h: 48, scale: 4, collide: false },
  billboard_welcome: { w: 128, h: 72, scale: 3, collide: true },
  billboard_title: { w: 128, h: 72, scale: 3, collide: true },
  hospital: { w: 208, h: 128, scale: 3.6, collide: true },
  bridge_span: { w: 360, h: 150, scale: 3.4, collide: false },
  shop_a: { w: 96, h: 112, scale: 3.4, collide: true },
  shop_b: { w: 88, h: 128, scale: 3.4, collide: true },
  shop_c: { w: 104, h: 100, scale: 3.4, collide: true },
  tower_a: { w: 84, h: 220, scale: 3.6, collide: true },
  tower_b: { w: 72, h: 180, scale: 3.6, collide: true },
  sign_robson: { w: 64, h: 92, scale: 2.4, collide: true },
  sign_stanley: { w: 112, h: 60, scale: 2.6, collide: true },
  sign_brockton: { w: 112, h: 60, scale: 2.6, collide: true },
  totem_a: { w: 40, h: 132, scale: 3, collide: true },
  totem_b: { w: 28, h: 112, scale: 3, collide: true },
  totem_c: { w: 30, h: 124, scale: 3, collide: true },
  gate_start: { w: 320, h: 120, scale: 3.2, collide: false },
  gate_milestone: { w: 320, h: 120, scale: 3.2, collide: false },
  gate_finish: { w: 320, h: 120, scale: 3.2, collide: false },
  car_sedan_white: { w: 100, h: 46, scale: 1, collide: true },
  car_sedan_red: { w: 100, h: 46, scale: 1, collide: true },
  car_hatch_teal: { w: 96, h: 48, scale: 1, collide: true },
  car_van_silver: { w: 100, h: 60, scale: 1, collide: true },
  car_suv_blue: { w: 104, h: 54, scale: 1, collide: true },
  fir: { w: 56, h: 128, scale: 3.4, collide: true },
  pine_to: { w: 48, h: 112, scale: 3.2, collide: true },
  maple_orange: { w: 72, h: 84, scale: 2.8, collide: true },
  maple_red: { w: 72, h: 84, scale: 2.8, collide: true },
  cottonwood: { w: 80, h: 100, scale: 3.2, collide: true },
  sage: { w: 40, h: 20, scale: 2, collide: false },
  pole: { w: 28, h: 120, scale: 2.8, collide: true },
  fence: { w: 48, h: 14, scale: 2.4, collide: false },
  dune_grass: { w: 48, h: 24, scale: 2.4, collide: false },
  barrier: { w: 48, h: 12, scale: 2.4, collide: false },
  condo_a: { w: 84, h: 240, scale: 3.6, collide: true },
  condo_b: { w: 72, h: 200, scale: 3.6, collide: true },
  shop_to_a: { w: 96, h: 112, scale: 3.4, collide: true },
  shop_to_b: { w: 88, h: 120, scale: 3.4, collide: true },
  sign_toronto: { w: 200, h: 56, scale: 3, collide: true },
  sign_lakeshore: { w: 84, h: 92, scale: 2.4, collide: true },
  billboard_toronto: { w: 128, h: 72, scale: 3, collide: true },
  car_streetcar: { w: 110, h: 70, scale: 1, collide: true },
  house_a: { w: 120, h: 96, scale: 3.4, collide: true },
  house_b: { w: 120, h: 96, scale: 3.4, collide: true },
  house_c: { w: 120, h: 96, scale: 3.4, collide: true },
  barn: { w: 128, h: 100, scale: 3.6, collide: true },
  diner: { w: 140, h: 96, scale: 3.2, collide: true },
  flagpole: { w: 40, h: 120, scale: 2.6, collide: true },
  campus_hall: { w: 220, h: 120, scale: 3.6, collide: true },
  sign_stony_brook: { w: 140, h: 44, scale: 2.6, collide: true },
  lighthouse: { w: 160, h: 210, scale: 4, collide: true },
  sign_montauk: { w: 120, h: 80, scale: 2.6, collide: true },
  billboard_li: { w: 128, h: 72, scale: 3, collide: true },
  car_wagon: { w: 100, h: 46, scale: 1, collide: true },
  shop_bo_a: { w: 96, h: 100, scale: 3.4, collide: true },
  shop_bo_b: { w: 104, h: 112, scale: 3.4, collide: true },
  sign_capitol: { w: 84, h: 92, scale: 2.4, collide: true },
  capitol: { w: 340, h: 200, scale: 8, collide: false },
  sbu_hospital: { w: 320, h: 220, scale: 6, collide: false },
  access_denied: { w: 150, h: 84, scale: 2.6, collide: true },
  tunnel_portal: { w: 440, h: 150, scale: 3.4, collide: false },
  pontoon_deck: { w: 160, h: 24, scale: 4, collide: false },
  i90_sign: { w: 160, h: 84, scale: 2.6, collide: true },
  sign_mercer: { w: 128, h: 84, scale: 2.6, collide: true },
  water_tower: { w: 60, h: 140, scale: 3.2, collide: true },
  silo: { w: 80, h: 130, scale: 3.4, collide: true },
  sign_micron: { w: 128, h: 84, scale: 2.6, collide: true },
  tech_campus: { w: 320, h: 120, scale: 4, collide: true },
  billboard_boise: { w: 128, h: 72, scale: 3, collide: true },
  car_pickup: { w: 104, h: 52, scale: 1, collide: true },
  glass_a: { w: 84, h: 240, scale: 3.6, collide: true },
  glass_b: { w: 72, h: 200, scale: 3.6, collide: true },
  sign_bellevue: { w: 128, h: 84, scale: 2.6, collide: true },
  sign_redmond: { w: 128, h: 84, scale: 2.6, collide: true },
  studio_b: { w: 300, h: 140, scale: 5, collide: true },
  billboard_seattle: { w: 128, h: 72, scale: 3, collide: true },
};

/** Player car art size (see render/spriteArt.ts). */
export const PLAYER_SPRITE_W = 112;
export const PLAYER_SPRITE_H = 50;

/** Width in road-normalized units (road half-width = 1). */
export const spriteWorldWidth = (id: SpriteId): number => {
  const m = SPRITE_META[id];
  return m.w * SPRITE_SCALE * m.scale;
};

export const PLAYER_WIDTH = PLAYER_SPRITE_W * SPRITE_SCALE * 0.9;
