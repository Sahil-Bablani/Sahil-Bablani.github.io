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
  | 'gate_start'
  | 'gate_milestone'
  | 'gate_finish'
  | 'car_sedan_white'
  | 'car_sedan_red'
  | 'car_hatch_teal'
  | 'car_van_silver'
  | 'car_suv_blue';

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
  gate_start: { w: 320, h: 120, scale: 3.2, collide: false },
  gate_milestone: { w: 320, h: 120, scale: 3.2, collide: false },
  gate_finish: { w: 320, h: 120, scale: 3.2, collide: false },
  car_sedan_white: { w: 100, h: 46, scale: 1, collide: true },
  car_sedan_red: { w: 100, h: 46, scale: 1, collide: true },
  car_hatch_teal: { w: 96, h: 48, scale: 1, collide: true },
  car_van_silver: { w: 100, h: 60, scale: 1, collide: true },
  car_suv_blue: { w: 104, h: 54, scale: 1, collide: true },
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
