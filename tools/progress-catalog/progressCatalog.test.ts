import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { blueprints } from '../../web/src/blueprints/catalog.ts';
import { levels } from '../../web/src/bug-hunt/catalog.ts';
import { incidents } from '../../web/src/incidents/catalog.ts';
import { problems } from '../../web/src/problems/catalog.ts';
import { reviews } from '../../web/src/reviews/catalog.ts';
import { progressCatalog } from './progressCatalog.ts';

const catalog = progressCatalog(fileURLToPath(new URL('../..', import.meta.url)));
const idsOf = (entries: readonly { id: string }[]) => entries.map(({ id }) => id).sort();

describe('progressCatalog', () => {
  it('lists the same Levels, Incidents, code reviews, Problems and Blueprints the site shows', () => {
    expect([...catalog.levels].sort()).toEqual(idsOf([...levels, ...incidents, ...reviews]));
    expect([...catalog.problems].sort()).toEqual(idsOf(problems));
    expect([...catalog.blueprints].sort()).toEqual(idsOf(blueprints));
  });

  it('never uses an id twice, since scores and play counts go by the id alone', () => {
    const ids = [...catalog.levels, ...catalog.problems, ...catalog.blueprints];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('lists the galaxies that can be opened', () => {
    expect(catalog.galaxies).toContain('java');
  });
});
