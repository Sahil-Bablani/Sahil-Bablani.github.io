import type { ChapterId } from '../../content/content';
import type { SpriteId } from '../spriteMeta';

/** One section of road. Curves/hills ease in and out over the section. */
export interface TrackSection {
  length: number; // in segments
  curve?: number; // + right, - left (2 easy, 4 medium, 6 hard)
  hill?: number; // height change in segment lengths
  /** S-curve: first half curves one way, second half the other. */
  sCurve?: boolean;
  /** Which side of the road is water (waterfront roads; 'both' for bridges). */
  water?: 'left' | 'right' | 'both';
  /** Ground beside the road: grass (default) or city pavement. */
  ground?: 'grass' | 'city';
}

export interface SceneryRule {
  sprite: SpriteId;
  side: 'left' | 'right' | 'both';
  every: number;
  /** Absolute road-normalized offset range from road center (road edge = 1). */
  offset: [number, number];
  chance?: number;
  /** Progress range (0..1 of the stage) where the rule applies. */
  from?: number;
  to?: number;
  /** Place only where the chosen side is water, grass, city pavement, or anywhere. */
  where?: 'water' | 'land' | 'city' | 'any';
}

export interface Landmark {
  sprite: SpriteId;
  at: number; // 0..1 of stage (values past 1 land in the run-off beyond the finish)
  offset: number; // signed road-normalized offset
}

export interface Milestone {
  id: string; // key into the chapter's `milestones` in content.ts
  at: number; // 0..1 of stage
}

export type BackdropLayer =
  | {
      kind: 'mountains';
      seed: number;
      color: string;
      shade: string;
      rim?: string;
      snow?: string;
      snowLine?: number; // 0..1 of layer height above which snow shows
      height: number; // px
      roughness: number;
      parallax: number;
    }
  | {
      kind: 'skyline';
      seed: number;
      color: string;
      shade: string;
      windows: string[];
      neon: string[];
      from: number; // 0..1 of layer width
      to: number;
      height: number;
      parallax: number;
      water?: { color: string; glint: string; height: number };
      /** Signature tower on the skyline (default: a slim saucer-topped observation tower). */
      tower?: 'saucer' | 'cn' | 'needle' | 'dome' | 'none';
      /** Where the tower sits, 0..1 between from and to (default 0.62). */
      towerAt?: number;
      /** Chance a building gets a neon roof line (default 0.3). */
      neonChance?: number;
    }
  | { kind: 'clouds'; seed: number; color: string; highlight: string; parallax: number; y: number };

export interface StagePalette {
  sky: Array<[number, string]>;
  fog: string;
  stars: number;
  sun?: { y: number; radius: number; top: string; bottom: string; glow: string };
  road: [string, string];
  rumble: [string, string];
  lane: string;
  grass: [string, string];
  water: [string, string];
  sidewalk: [string, string];
  /** Ground colour for city sections (defaults to the sidewalk colour). */
  pavement?: [string, string];
  /** Tint applied to the player car's body highlights to match ambient light. */
  carRim: string;
  /** Sparkle colour on open water (default warm pink). */
  glint?: string;
  /** Soft glow along the horizon (default pink). */
  horizonGlow?: string;
  /** Star colours [dim, bright, glow]. */
  starColors?: [string, string, string];
  /** Colour of the edge vignette. */
  vignette?: string;
}

export type ParticleKind = 'petals' | 'rain' | 'snow' | 'leaves' | 'dust';

export interface TrafficConfig {
  count: number;
  speed: [number, number]; // fraction of max speed
  models: SpriteId[];
}

export interface StageDef {
  id: ChapterId;
  seed: number;
  sections: TrackSection[];
  palette: StagePalette;
  backdrop: BackdropLayer[];
  scenery: SceneryRule[];
  landmarks: Landmark[];
  milestones: Milestone[];
  traffic: TrafficConfig;
  particles?: { kind: ParticleKind; density: number };
  /** Gate banner labels (pixel text on the arches). */
  gateLabels: { start: string; milestone: string; finish: string };
}
