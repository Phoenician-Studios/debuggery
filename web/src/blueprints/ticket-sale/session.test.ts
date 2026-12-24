import { describe, expect, it } from 'vitest';
import { firstDesign } from './design.ts';
import {
  comparableRuns,
  comparedRun,
  isSolved,
  mostRuns,
  newSession,
  nextNight,
  play,
  type Night,
  type Session,
} from './session.ts';

function after(session: Session, night: Night, isMet: boolean): Session {
  const { design, guess } = session;
  const result = { targets: [{ id: 'sells' as const, isMet, actual: 0 }], answeredWithin: 0 };
  return play(session, { type: 'finish', run: { design, guess, night, result } });
}

describe('the session', () => {
  it('changes one decision and leaves the rest', () => {
    const { design } = play(newSession, { type: 'change', change: { servers: 3 } });
    expect(design).toEqual({ ...firstDesign, servers: 3 });
  });

  it('keeps a guess with its run, and asks again for the next', () => {
    const guessed = play(newSession, { type: 'guess', guess: 'database' });
    const finished = after(guessed, 'opening', false);
    expect(finished.runs.at(-1)?.guess).toBe('database');
    expect(finished.guess).toBeNull();
  });

  it('opens the second night only for the design that passed the first', () => {
    expect(nextNight(newSession)).toBe('opening');
    expect(nextNight(after(newSession, 'opening', false))).toBe('opening');
    const passed = after(newSession, 'opening', true);
    expect(nextNight(passed)).toBe('second');
    const changed = play(passed, { type: 'change', change: { servers: 9 } });
    expect(nextNight(changed)).toBe('opening');
    expect(nextNight(after(passed, 'second', false))).toBe('opening');
  });

  it('is solved by passing the second night, and stays solved', () => {
    const passed = after(newSession, 'opening', true);
    expect(isSolved(passed)).toBe(false);
    expect(isSolved(after(passed, 'second', false))).toBe(false);
    const solved = after(passed, 'second', true);
    expect(isSolved(after(solved, 'opening', false))).toBe(true);
  });

  it('forgets everything when the player starts over', () => {
    expect(play(after(newSession, 'opening', true), { type: 'start over' })).toEqual(newSession);
  });
});

describe('comparing runs', () => {
  it('has nothing to compare a first run with', () => {
    expect(comparedRun(newSession)).toBeUndefined();
    expect(comparedRun(after(newSession, 'opening', true))).toBeUndefined();
  });

  it('compares with the run before, until the player picks another', () => {
    let session = newSession;
    for (let i = 0; i < 3; i++) session = after(session, 'opening', false);
    expect(comparedRun(session)?.number).toBe(2);
    session = play(session, { type: 'compare', with: 1 });
    expect(comparedRun(session)?.number).toBe(1);
    expect(comparedRun(after(session, 'opening', false))?.number).toBe(1);
  });

  it('never compares two different nights', () => {
    let session = after(after(newSession, 'opening', true), 'second', false);
    expect(comparableRuns(session)).toEqual([]);
    session = after(play(session, { type: 'compare', with: 2 }), 'opening', true);
    expect(comparedRun(session)?.number).toBe(1);
  });
});

describe('a long list of runs', () => {
  it('drops the oldest and keeps the numbers', () => {
    let session = newSession;
    for (let i = 0; i < mostRuns + 2; i++) session = after(session, 'opening', false);
    expect(session.runs).toHaveLength(mostRuns);
    expect(session.runs[0]?.number).toBe(3);
    expect(session.runs.at(-1)?.number).toBe(mostRuns + 2);
  });

  it('never drops the run that solved it', () => {
    let session = after(newSession, 'second', true);
    for (let i = 0; i < mostRuns + 2; i++) session = after(session, 'opening', false);
    expect(session.runs).toHaveLength(mostRuns);
    expect(isSolved(session)).toBe(true);
  });

  it('makes room for a new run when every run kept has solved it', () => {
    let session = newSession;
    for (let i = 0; i < mostRuns; i++) session = after(session, 'second', true);
    session = after(session, 'opening', false);
    expect(session.runs).toHaveLength(mostRuns);
    expect(session.runs.at(-1)).toMatchObject({ number: mostRuns + 1, night: 'opening' });
    expect(isSolved(session)).toBe(true);
  });
});
