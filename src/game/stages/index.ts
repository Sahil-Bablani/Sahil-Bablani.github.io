import type { ChapterId } from '../../content/content';
import type { StageDef } from './types';
import { vancouver } from './vancouver';

/** Playable stage data. Add the remaining chapters here as they are built. */
export const STAGES: Partial<Record<ChapterId, StageDef>> = {
  vancouver,
};

export const FIRST_STAGE: ChapterId = 'vancouver';

export const getStage = (id: ChapterId): StageDef => {
  const stage = STAGES[id];
  if (!stage) throw new Error(`Stage not built yet: ${id}`);
  return stage;
};
