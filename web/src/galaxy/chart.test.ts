import { describe, expect, it } from 'vitest';
import { required } from '../test/required.ts';
import { chartGalaxies } from './chart.ts';
import { chartedGalaxies } from './galaxies.ts';
import { distance } from './vec3.ts';

function level(id: string, language: string, ...topics: string[]) {
  return { id, language, topics };
}

function placesOf(...levels: ReturnType<typeof level>[]) {
  return chartGalaxies(chartedGalaxies, levels).map(({ galaxy, constellation, stars }) => ({
    place: `${galaxy.id}/${constellation.id}`,
    ids: stars.map((star) => star.level.id),
  }));
}

describe('chartGalaxies', () => {
  it.each([
    ['javascript', ['off-by-one'], 'javascript/pitfalls'],
    ['javascript', ['promises'], 'javascript/async'],
    ['javascript', ['async/await'], 'javascript/async'],
    ['typescript', ['promises'], 'javascript/types'],
    ['typescript', ['security'], 'javascript/security'],
    ['java', ['transactions'], 'java/spring'],
    ['java', ['JPA', 'transactions'], 'java/persistence'],
    ['java', ['security', 'JPA'], 'java/security'],
  ])('puts %s about %j in %s', (language, topics, place) => {
    expect(placesOf(level('a', language, ...topics))).toEqual([{ place, ids: ['a'] }]);
  });

  it('leaves out empty constellations and languages without a galaxy', () => {
    expect(placesOf()).toEqual([]);
    expect(placesOf(level('a', 'cobol'))).toEqual([]);
  });

  it('starts with the broadest constellation and keeps the Levels in order', () => {
    expect(
      placesOf(
        level('hole', 'javascript', 'security'),
        level('first', 'javascript', 'dates'),
        level('second', 'javascript', 'arrays'),
      ),
    ).toEqual([
      { place: 'javascript/pitfalls', ids: ['first', 'second'] },
      { place: 'javascript/security', ids: ['hole'] },
    ]);
  });

  it.each([1, 2, 7, 12])('keeps %i stars apart and inside their galaxy', (count) => {
    const levels = Array.from({ length: count }, (_, i) => level(`level-${i}`, 'javascript'));
    const { stars, galaxy, center, reach } = required(
      chartGalaxies(chartedGalaxies, levels)[0],
      'a constellation',
    );
    expect(stars).toHaveLength(count);
    for (const [index, star] of stars.entries()) {
      expect(distance(star.position, galaxy.center)).toBeLessThan(galaxy.radius);
      expect(distance(star.position, center)).toBeLessThanOrEqual(reach);
      for (const other of stars.slice(index + 1)) {
        expect(distance(star.position, other.position)).toBeGreaterThan(0.7);
      }
    }
  });

  it('keeps a crowded constellation inside a small galaxy', () => {
    const levels = Array.from({ length: 12 }, (_, i) => level(`level-${i}`, 'java'));
    for (const { stars, galaxy } of chartGalaxies(chartedGalaxies, levels)) {
      for (const { position } of stars) {
        expect(distance(position, galaxy.center)).toBeLessThan(galaxy.radius);
      }
    }
  });

  it('puts the same Levels in the same places every time', () => {
    const levels = [level('a', 'java'), level('b', 'java')];
    expect(chartGalaxies(chartedGalaxies, levels)).toEqual(chartGalaxies(chartedGalaxies, levels));
  });
});
