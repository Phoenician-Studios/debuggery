import { describe, expect, it } from 'vitest';
import { firstDesign } from './design.ts';
import type { EveningReport } from './report.ts';
import {
  isSolved,
  newSession,
  nextNight,
  play,
  previousRun,
  type Night,
  type Session,
} from './session.ts';

const reportWith = (isMet: boolean): EveningReport => ({
  targets: [{ id: 'sells', isMet, actual: 0 }],
  weakSpots: [],
  samples: [],
  answeredWithin: 0,
  stories: [],
  logs: [],
  tables: [],
});

function after(session: Session, night: Night, isMet: boolean): Session {
  const { design, guess } = session;
  return play(session, {
    type: 'finish',
    run: { design, guess, night, report: reportWith(isMet) },
  });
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

  it('compares a run with the last one on the same night', () => {
    const first = after(newSession, 'opening', true);
    expect(previousRun(first)).toBeUndefined();
    const second = after(first, 'second', false);
    expect(previousRun(second)).toBeUndefined();
    expect(previousRun(after(second, 'opening', true))).toBe(first.runs[0]);
  });
});
