import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { levels } from '../../web/src/bug-hunt/catalog.ts';
import { incidents } from '../../web/src/incidents/catalog.ts';
import { problems } from '../../web/src/problems/catalog.ts';
import { progressCatalog } from './progressCatalog.ts';

const catalog = progressCatalog(fileURLToPath(new URL('../..', import.meta.url)));
const idsOf = (entries: readonly { id: string }[]) => entries.map(({ id }) => id).sort();

describe('progressCatalog', () => {
  it('lists the same Levels, incidents and Problems the site shows', () => {
    expect([...catalog.levels].sort()).toEqual(idsOf([...levels, ...incidents]));
    expect([...catalog.problems].sort()).toEqual(idsOf(problems));
  });

  it('never gives an incident the id of a Level, since they share the best scores', () => {
    expect(new Set(catalog.levels).size).toBe(catalog.levels.length);
  });

  it('lists the galaxies that can be opened', () => {
    expect(catalog.galaxies).toContain('java');
  });
});
