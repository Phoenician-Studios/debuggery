import { describe, expect, it } from 'vitest';
import { isFinished, lostChangeOf, playTurns, type Person, type Protection } from './shelf.ts';
import { detailsOf, nextStepOf, resultOf } from './words.ts';

const interleaved: Person[] = ['Ana', 'Ben', 'Ana', 'Ben'];
const oneByOne: Person[] = ['Ana', 'Ana', 'Ben', 'Ben'];

/** Every order of six turns, which is enough for anyone to try again once. */
const everyOrder = Array.from({ length: 64 }, (_, bits) =>
  Array.from({ length: 6 }, (_, turn): Person => ((bits >> turn) & 1 ? 'Ana' : 'Ben')),
);

describe('without protection', () => {
  it('loses the change of whoever saves first after both have read', () => {
    const shelf = playTurns('none', interleaved);
    expect(shelf.jars).toBe(7);
    expect(resultOf(shelf)).toBe('Ana’s change is lost.');
    expect(detailsOf(shelf)).toContain('There should be 6, and nobody got an error.');

    const reversed = playTurns('none', ['Ana', 'Ben', 'Ben', 'Ana']);
    expect(reversed.jars).toBe(9);
    expect(lostChangeOf(reversed)).toBe('Ben');
  });

  it('is fine when one finishes before the other starts', () => {
    const shelf = playTurns('none', oneByOne);
    expect(shelf.jars).toBe(6);
    expect(resultOf(shelf)).toBe('Both changes are saved.');
  });
});

describe('with protection', () => {
  it.each<Protection>(['atomic', 'lock', 'version'])('%s never loses a change', (protection) => {
    const played = everyOrder.map((turns) => playTurns(protection, turns));
    expect(played.filter(lostChangeOf)).toEqual([]);
    const finished = played.filter(isFinished);
    expect(finished.length).toBeGreaterThan(0);
    expect(new Set(finished.map((shelf) => shelf.jars))).toEqual(new Set([6]));
  });

  it('makes Ben wait for a lock, then read the new number', () => {
    const waiting = playTurns('lock', ['Ana', 'Ben']);
    expect(nextStepOf(waiting, 'lock', 'Ben')).toBe('Ben is waiting');
    expect(playTurns('lock', ['Ana', 'Ben', 'Ben'])).toEqual(waiting);
    expect(playTurns('lock', ['Ana', 'Ben', 'Ana']).progress.Ben).toMatchObject({
      phase: 'read',
      copy: 9,
    });
  });

  it('refuses a save when the version has moved on, and lets Ben try again', () => {
    const refused = playTurns('version', interleaved);
    expect(refused.jars).toBe(9);
    expect(resultOf(refused)).toBe('They aren’t finished yet.');
    expect(detailsOf(refused)).toContain('Ben has to read again');
    expect(nextStepOf(refused, 'version', 'Ben')).toBe('Ben reads again');
    const readAgain = playTurns('version', [...interleaved, 'Ben']);
    expect(detailsOf(readAgain)).not.toContain('has to read again');
    expect(nextStepOf(readAgain, 'version', 'Ben')).toBe('Ben saves');
    expect(playTurns('version', [...interleaved, 'Ben', 'Ben']).jars).toBe(6);
  });
});
