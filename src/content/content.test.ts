import { describe, expect, it } from 'vitest';
import { longIsland } from '../game/stages/longIsland';
import { content, PLACEHOLDER_PREFIX } from './content';

/** Every string in the content tree, with its path. */
function strings(value: unknown, path = 'content'): Array<[string, string]> {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, `${path}.${k}`));
  return [];
}

describe('content', () => {
  it('has no TODO placeholders or empty strings left to render', () => {
    const bad = strings(content).filter(([, s]) => s.startsWith(PLACEHOLDER_PREFIX) || /\bTODO\b/.test(s) || s.trim() === '');
    expect(bad).toEqual([]);
  });

  it('points the Stony Brook detour at the campus checkpoint', () => {
    const li = content.chapters.find((c) => c.id === 'long-island')!;
    expect(li.detour).toBeDefined();
    expect(li.detour!.from).toBeLessThan(li.detour!.recalc);
    const checkpoint = longIsland.milestones.find((m) => m.id === 'stony-brook')!;
    expect(li.detour!.from).toBeLessThan(checkpoint.at);
    expect(li.detour!.to).toBeGreaterThan(checkpoint.at);
  });
});
