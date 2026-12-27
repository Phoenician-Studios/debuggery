import { describe, expect, it } from 'vitest';
import {
  comparableRuns,
  comparedRun,
  isSolved,
  lastOwnCrowd,
  mostRuns,
  newSession as sessionFrom,
  nextRush,
  play,
  type Rush,
  type Session,
} from './session.ts';

/** A lab as small as they come. */
const firstDesign = { servers: 1, cache: 'none' };
interface Crowd {
  people: number;
}
type Saved = Session<typeof firstDesign, never, Crowd>;
const newSession: Saved = sessionFrom(firstDesign);

function after(session: Saved, rush: Rush<Crowd>, isMet: boolean): Saved {
  const { design, guess } = session;
  const result = { targets: [{ id: 'sells', isMet, actual: 0 }], answeredWithin: 0 };
  return play(session, { type: 'finish', run: { design, guess, rush, result } });
}

describe('the session', () => {
  it('changes one decision and leaves the rest', () => {
    const { design } = play(newSession, { type: 'change', change: { servers: 3 } });
    expect(design).toEqual({ ...firstDesign, servers: 3 });
  });

  it('keeps a guess with its run, and asks again for the next', () => {
    const guessed = play(newSession, { type: 'guess', guess: 'database' });
    const finished = after(guessed, 'first', false);
    expect(finished.runs.at(-1)?.guess).toBe('database');
    expect(finished.guess).toBeNull();
  });

  it('opens the second rush only for the design that passed the first', () => {
    expect(nextRush(newSession)).toBe('first');
    expect(nextRush(after(newSession, 'first', false))).toBe('first');
    const passed = after(newSession, 'first', true);
    expect(nextRush(passed)).toBe('second');
    const changed = play(passed, { type: 'change', change: { servers: 9 } });
    expect(nextRush(changed)).toBe('first');
    expect(nextRush(after(passed, 'second', false))).toBe('first');
  });

  it('is solved by passing the second rush, and stays solved', () => {
    const passed = after(newSession, 'first', true);
    expect(isSolved(passed)).toBe(false);
    expect(isSolved(after(passed, 'second', false))).toBe(false);
    const solved = after(passed, 'second', true);
    expect(isSolved(after(solved, 'first', false))).toBe(true);
  });

  it('forgets everything when the player starts over', () => {
    expect(
      play(after(newSession, 'first', true), { type: 'start over', design: firstDesign }),
    ).toEqual(newSession);
  });
});

describe('comparing runs', () => {
  it('has nothing to compare a first run with', () => {
    expect(comparedRun(newSession)).toBeUndefined();
    expect(comparedRun(after(newSession, 'first', true))).toBeUndefined();
  });

  it('compares with the run before, until the player picks another', () => {
    let session = newSession;
    for (let i = 0; i < 3; i++) session = after(session, 'first', false);
    expect(comparedRun(session)?.number).toBe(2);
    session = play(session, { type: 'compare', with: 1 });
    expect(comparedRun(session)?.number).toBe(1);
    expect(comparedRun(after(session, 'first', false))?.number).toBe(1);
  });

  it('never compares two different rushes', () => {
    let session = after(after(newSession, 'first', true), 'second', false);
    expect(comparableRuns(session)).toEqual([]);
    session = after(play(session, { type: 'compare', with: 2 }), 'first', true);
    expect(comparedRun(session)?.number).toBe(1);
  });
});

describe('a long list of runs', () => {
  it('drops the oldest and keeps the numbers', () => {
    let session = newSession;
    for (let i = 0; i < mostRuns + 2; i++) session = after(session, 'first', false);
    expect(session.runs).toHaveLength(mostRuns);
    expect(session.runs[0]?.number).toBe(3);
    expect(session.runs.at(-1)?.number).toBe(mostRuns + 2);
  });

  it('never drops the run that solved it', () => {
    let session = after(newSession, 'second', true);
    for (let i = 0; i < mostRuns + 2; i++) session = after(session, 'first', false);
    expect(session.runs).toHaveLength(mostRuns);
    expect(isSolved(session)).toBe(true);
  });

  it('makes room for a new run when every run kept has solved it', () => {
    let session = newSession;
    for (let i = 0; i < mostRuns; i++) session = after(session, 'second', true);
    session = after(session, 'first', false);
    expect(session.runs).toHaveLength(mostRuns);
    expect(session.runs.at(-1)).toMatchObject({ number: mostRuns + 1, rush: 'first' });
    expect(isSolved(session)).toBe(true);
  });
});

describe('a crowd of the player’s own', () => {
  const small = { ownCrowd: { people: 100 } };
  const large = { ownCrowd: { people: 900 } };

  it('is played instead of the set rushes until the player goes back', () => {
    const passed = after(newSession, 'first', true);
    const own = play(passed, { type: 'choose crowd', ownCrowd: small.ownCrowd });
    expect(nextRush(own)).toEqual(small);
    expect(nextRush(play(own, { type: 'choose crowd', ownCrowd: null }))).toBe('second');
  });

  it('never solves the lab, and never stands in for the first rush', () => {
    const own = after(newSession, large, true);
    expect(isSolved(own)).toBe(false);
    expect(nextRush(own)).toBe('first');
    expect(isSolved(after(after(own, 'first', true), large, true))).toBe(false);
  });

  it('leaves the second rush open for the design that passed the first', () => {
    const passed = after(newSession, 'first', true);
    expect(nextRush(after(passed, large, false))).toBe('second');
    expect(nextRush(after(after(passed, 'second', false), large, true))).toBe('first');
  });

  it('is only compared with the very same crowd', () => {
    let session = after(after(newSession, 'first', false), small, false);
    expect(comparableRuns(session)).toEqual([]);
    session = after(session, large, false);
    expect(comparableRuns(session)).toEqual([]);
    session = after(session, { ownCrowd: { people: 100 } }, true);
    expect(comparableRuns(session).map(({ number }) => number)).toEqual([2]);
    session = after(session, 'first', true);
    expect(comparableRuns(session).map(({ number }) => number)).toEqual([1]);
  });

  it('is remembered from the last run that had one', () => {
    expect(lastOwnCrowd(newSession)).toBeUndefined();
    const session = after(after(after(newSession, small, true), large, true), 'first', true);
    expect(lastOwnCrowd(session)).toEqual(large.ownCrowd);
  });
});
