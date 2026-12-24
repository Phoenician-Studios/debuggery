import { describe, expect, it } from 'vitest';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { firstDesign, type Design } from './design.ts';
import { bigShow, weekday, type Morning } from './morning.ts';
import { simulate } from './simulate.ts';
import { checkTargets, type TargetId } from './targets.ts';
import { findWeakSpots, type WeakSpotId } from './weakSpots.ts';

/** Room for the popular links only, and copies that may get old. */
const smallCache: Design = {
  servers: 6,
  cachedLinks: 6000,
  keepSeconds: 100,
  onMiss: 'one-asks',
  codeLength: 6,
  codes: 'save-if-free',
};

/** Room for every link people click, and copies that are never old. */
const freshCopies: Design = { ...smallCache, cachedLinks: 10_000, keepSeconds: 30 };

function play(design: Design, morning: Morning) {
  const outcome = simulate(design, morning);
  const targets = checkTargets(design, outcome);
  return {
    missed: targets.filter(({ isMet }) => !isMet).map(({ id }) => id),
    broke: findWeakSpots(outcome, targets).map(({ id }) => id),
  };
}

const works = { missed: [], broke: [] };

describe('the link shortener', { timeout: simulationTimeout }, () => {
  it('starts from a design that loses links, is easy to guess and can’t answer', () => {
    expect(play(firstDesign, weekday)).toEqual({
      missed: ['keeps-links', 'hard-to-guess', 'answers'],
      broke: ['codes', 'servers', 'guessing'],
    });
  });

  describe.each([
    ['a small cache', smallCache],
    ['fresh copies', freshCopies],
  ])('with %s', (_name, design) => {
    it('works on a normal morning and in the big show', () => {
      expect(play(design, weekday)).toEqual(works);
      expect(play(design, bigShow)).toEqual(works);
    });

    it.each([1, 2])('holds up whoever comes, crowd %i', (seed) => {
      expect(play(design, { ...weekday, seed })).toEqual(works);
      expect(play(design, { ...bigShow, seed })).toEqual(works);
    });
  });

  it.each<[string, Partial<Design>, TargetId[], WeakSpotId[]]>([
    ['two servers', { servers: 2 }, ['keeps-links', 'answers'], ['servers']],
    ['no cache', { cachedLinks: 0 }, ['keeps-links', 'answers'], ['database']],
    [
      'a tiny cache',
      { cachedLinks: 1000, keepSeconds: 60 },
      ['keeps-links', 'answers'],
      ['database'],
    ],
    ['copies that hardly last', { keepSeconds: 5 }, ['keeps-links', 'answers'], ['database']],
    ['copies that last for minutes', { keepSeconds: 300 }, ['takes-down'], ['old copies']],
    ['codes saved without a check', { codes: 'save-anyway' }, ['keeps-links'], ['codes']],
    ['codes in order', { codes: 'count-up' }, ['hard-to-guess'], ['guessing']],
    ['short codes', { codeLength: 5 }, ['hard-to-guess'], ['guessing']],
    ['long codes', { codeLength: 7 }, ['code-length'], []],
    ['far too many servers', { servers: 12 }, ['budget'], []],
  ])('fails with %s', (_name, change, missed, broke) => {
    expect(play({ ...smallCache, ...change }, weekday)).toEqual({ missed, broke });
  });

  it.each<[string, Partial<Design>, TargetId[], WeakSpotId]>([
    ['too few servers', { servers: 4 }, ['keeps-links', 'answers'], 'servers'],
    ['a cache with little room', { cachedLinks: 3000 }, ['keeps-links', 'answers'], 'database'],
    ['everyone asking for the popular link', { onMiss: 'everyone-asks' }, ['answers'], 'one link'],
  ])('only shows in the big show that there was %s', (_name, change, missed, spot) => {
    const design = { ...smallCache, ...change };
    expect(play(design, weekday)).toEqual(works);
    expect(play(design, bigShow)).toEqual({ missed, broke: [spot] });
  });

  it('names the popular link, even when something else was slow for a moment before it', () => {
    const design: Design = { ...freshCopies, onMiss: 'everyone-asks' };
    expect(play(design, bigShow).broke).toEqual(['one link']);
    expect(play({ ...design, servers: 5, keepSeconds: 60 }, bigShow).broke).toContain('one link');
  });

  it('counts a new link as lost when the servers turn it away', () => {
    const { log, notSaved } = simulate({ ...smallCache, servers: 2 }, weekday);
    expect(notSaved).toBeGreaterThan(0);
    expect(log.countOf('link turned away')).toBe(notSaved);
  });

  it('runs out of codes with four characters', () => {
    const { missed } = play({ ...smallCache, codeLength: 4, codes: 'count-up' }, weekday);
    expect(missed).toEqual(['keeps-links', 'hard-to-guess']);
  });

  it('gives the same morning every time', () => {
    const [first, again] = [1, 2].map(() => simulate(smallCache, weekday));
    expect(again?.samples).toEqual(first?.samples);
    expect(again?.log.lines).toEqual(first?.log.lines);
  });
});
