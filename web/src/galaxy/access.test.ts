import { describe, expect, it } from 'vitest';
import { earnedGalaxies, isFinished, lockOn, openGalaxiesFor, progressIn } from './access.ts';
import { chartGalaxies } from './chart.ts';
import { chartedGalaxies } from './galaxies.ts';

const chart = chartGalaxies(chartedGalaxies, [
  { id: 'js', language: 'javascript', topics: [] },
  { id: 'ts', language: 'typescript', topics: [] },
  { id: 'spring', language: 'java', topics: [] },
]);
const newcomer = { unlockedIds: [], isAdmin: false };
const idsOpenTo = (...args: Parameters<typeof openGalaxiesFor>) =>
  openGalaxiesFor(...args).map(({ id }) => id);

describe('progressIn', () => {
  it('counts the lit stars of one galaxy', () => {
    expect(progressIn('javascript', chart, { js: 40, spring: 90 })).toEqual({ lit: 1, total: 2 });
    expect(progressIn('python', chart, {})).toEqual({ lit: 0, total: 0 });
  });
});

it('a galaxy with no stars is never finished', () => {
  expect(isFinished({ lit: 0, total: 0 })).toBe(false);
  expect(isFinished({ lit: 1, total: 2 })).toBe(false);
  expect(isFinished({ lit: 2, total: 2 })).toBe(true);
});

describe('openGalaxiesFor', () => {
  it('opens Java only once JavaScript and TypeScript are both done', () => {
    expect(idsOpenTo(chart, { js: 100 }, newcomer)).toEqual(['javascript']);
    expect(idsOpenTo(chart, { js: 100, ts: 10 }, newcomer)).toEqual(['javascript', 'java']);
    expect(earnedGalaxies(chart, { js: 100, ts: 10 })).toEqual(['java']);
  });

  it('keeps a galaxy open when new Levels arrive in the one that led there', () => {
    expect(idsOpenTo(chart, { js: 100 }, { ...newcomer, unlockedIds: ['java'] })).toContain('java');
  });

  it('opens everything that has Levels for an admin', () => {
    expect(idsOpenTo(chart, {}, { ...newcomer, isAdmin: true })).toEqual(['javascript', 'java']);
  });
});

describe('lockOn', () => {
  const open = (scores: Record<string, number>) => openGalaxiesFor(chart, scores, newcomer);

  it('says which galaxy to finish and how far along it is', () => {
    expect(lockOn('spring', chart, open({ js: 100 }), { js: 100 })).toEqual({
      byFinishing: 'JavaScript & TypeScript',
      lit: 1,
      total: 2,
    });
  });

  it('is null for a Level the player can go to', () => {
    const finished = { js: 100, ts: 10 };
    expect(lockOn('js', chart, open({}), {})).toBeNull();
    expect(lockOn('spring', chart, open(finished), finished)).toBeNull();
    expect(lockOn('nowhere', chart, open({}), {})).toBeNull();
  });
});
