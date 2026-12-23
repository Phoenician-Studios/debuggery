import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { levels } from '../../web/src/bug-hunt/catalog.ts';
import { problems } from '../../web/src/problems/catalog.ts';
import { progressCatalog } from './progressCatalog.ts';

const catalog = progressCatalog(fileURLToPath(new URL('../..', import.meta.url)));
const idsOf = (entries: readonly { id: string }[]) => entries.map(({ id }) => id).sort();

describe('progressCatalog', () => {
  it('lists the same Levels and Problems the site shows', () => {
    expect([...catalog.levels].sort()).toEqual(idsOf(levels));
    expect([...catalog.problems].sort()).toEqual(idsOf(problems));
  });

  it('lists the galaxies that can be opened', () => {
    expect(catalog.galaxies).toContain('java');
  });
});
