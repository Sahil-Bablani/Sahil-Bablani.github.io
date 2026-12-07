import type { ChapterId } from '../../content/content';
import type { StageDef } from './types';
import { vancouver } from './vancouver';
import { toronto } from './toronto';
import { longIsland } from './longIsland';
import { boise } from './boise';
import { seattle } from './seattle';

/** Chapters in driving order; the run flows from one to the next. */
export const STAGE_ORDER: readonly StageDef[] = [vancouver, toronto, longIsland, boise, seattle];

export const STAGES: Partial<Record<ChapterId, StageDef>> = Object.fromEntries(STAGE_ORDER.map((s) => [s.id, s]));

export const FIRST_STAGE: ChapterId = STAGE_ORDER[0].id;

export const getStage = (id: ChapterId): StageDef => {
  const stage = STAGES[id];
  if (!stage) throw new Error(`Stage not built yet: ${id}`);
  return stage;
};

export const stageAt = (index: number): StageDef => STAGE_ORDER[Math.max(0, Math.min(STAGE_ORDER.length - 1, index))];
