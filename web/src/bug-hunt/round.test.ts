import { describe, expect, it } from 'vitest';
import { recordings } from '../test/recordings.ts';
import { currentScore, newRound, playMove, type RoundAction, type RoundState } from './round.ts';
import { required } from '../test/required.ts';

const level = required(
  recordings.find(({ id }) => id === 'async-foreach-total'),
  'the async-foreach-total Level',
);
const firstProbeId = required(level.probes[0], 'a Probe').id;

const faultLine = { file: level.fault.file, line: level.fault.line };
const correctFix = required(
  level.fixes.find((fix) => fix.correct),
  'a correct Fix option',
);
const wrongFix = required(
  level.fixes.find((fix) => !fix.correct),
  'a wrong Fix option',
);

function play(...actions: RoundAction[]): RoundState {
  return actions.reduce((round, action) => playMove(level, round, action), newRound);
}

describe('playMove', () => {
  it('moves from finding the line, to picking the fix, to solved', () => {
    const round = play(
      { type: 'accuse-line', line: faultLine },
      { type: 'choose-fix', fixId: correctFix.id },
    );
    expect(round.stage).toBe('solved');
    expect(round.moves).toEqual(['right-line', 'right-fix']);
    expect(currentScore(round)).toBe(100);
  });

  it('charges for a wrong line once, however often it is clicked', () => {
    const wrongLine = { file: level.fault.file, line: 1 };
    const round = play(
      { type: 'accuse-line', line: wrongLine },
      { type: 'accuse-line', line: wrongLine },
    );
    expect(round.wrongLines).toHaveLength(1);
    expect(round.stage).toBe('find-the-line');
  });

  it('counts an accepted line as the bug', () => {
    const accepted = { file: level.fault.file, line: level.fault.line + 1 };
    const accuse = (acceptedLines: (typeof accepted)[]) =>
      playMove({ ...level, acceptedLines }, newRound, { type: 'accuse-line', line: accepted });
    expect(accuse([]).moves).toEqual(['wrong-line']);
    expect(accuse([accepted])).toMatchObject({ stage: 'pick-the-fix', moves: ['right-line'] });
  });

  it('answers a lead with its reply, at a lower cost than another wrong line', () => {
    const line = { file: level.fault.file, line: 1 };
    const withLead = { ...level, leads: [{ ...line, reply: 'It only names the function.' }] };
    const onLead = playMove(withLead, newRound, { type: 'accuse-line', line });
    expect(onLead).toMatchObject({
      moves: ['lead'],
      wrongLines: [line],
      reply: 'It only names the function.',
    });
    expect(currentScore(onLead)).toBe(95);
    expect(playMove(withLead, onLead, { type: 'accuse-line', line })).toBe(onLead);

    const next = playMove(withLead, onLead, { type: 'accuse-line', line: { ...line, line: 2 } });
    expect(next).toMatchObject({ moves: ['lead', 'wrong-line'], reply: null });
    expect(currentScore(next)).toBe(80);
  });

  it('charges for a probe only the first time it is opened', () => {
    const probeId = firstProbeId;
    const round = play({ type: 'open-probe', probeId }, { type: 'open-probe', probeId });
    expect(round.openedProbeIds).toEqual([probeId]);
  });

  it('ignores a fix chosen before the line is found', () => {
    const round = play({ type: 'choose-fix', fixId: correctFix.id });
    expect(round).toBe(newRound);
  });

  it('keeps going after a wrong fix and records it', () => {
    const round = play(
      { type: 'accuse-line', line: faultLine },
      { type: 'choose-fix', fixId: wrongFix.id },
    );
    expect(round.stage).toBe('pick-the-fix');
    expect(round.wrongFixIds).toEqual([wrongFix.id]);
  });

  it('solves the Level with a written fix that passes every test, and keeps the code', () => {
    const round = play(
      { type: 'accuse-line', line: faultLine },
      { type: 'test-written-fix', code: 'fixed', verdict: 'fixed' },
    );
    expect(round.stage).toBe('solved');
    expect(round.writtenFix).toBe('fixed');
    expect(round.moves).toEqual(['right-line', 'right-fix']);
    expect(currentScore(round)).toBe(100);
  });

  it('charges a written fix that misses a Hidden test like a wrong pick, once per version', () => {
    const round = play(
      { type: 'accuse-line', line: faultLine },
      { type: 'test-written-fix', code: 'first try', verdict: 'misses-hidden' },
      { type: 'test-written-fix', code: 'first try', verdict: 'misses-hidden' },
      { type: 'test-written-fix', code: 'second try', verdict: 'misses-hidden' },
    );
    expect(round.stage).toBe('pick-the-fix');
    expect(round.missedWrittenFixes).toEqual(['first try', 'second try']);
    expect(round.moves).toEqual(['right-line', 'wrong-fix', 'wrong-fix']);
    expect(currentScore(round)).toBe(60);
  });

  it('counts written and picked wrong fixes together', () => {
    const round = play(
      { type: 'accuse-line', line: faultLine },
      { type: 'choose-fix', fixId: wrongFix.id },
      { type: 'test-written-fix', code: 'a guess', verdict: 'misses-hidden' },
    );
    expect(currentScore(round)).toBe(60);
  });

  it('lets the player work on a written fix for free until it passes the Visible tests', () => {
    const found = play({ type: 'accuse-line', line: faultLine });
    const action = { type: 'test-written-fix', code: 'half done', verdict: 'not-yet' } as const;
    expect(playMove(level, found, action)).toBe(found);
  });

  it('ignores a written fix tested before the line is found', () => {
    const round = play({ type: 'test-written-fix', code: 'early', verdict: 'fixed' });
    expect(round).toBe(newRound);
  });

  it('ignores everything once solved', () => {
    const solved = play(
      { type: 'accuse-line', line: faultLine },
      { type: 'choose-fix', fixId: correctFix.id },
    );
    expect(playMove(level, solved, { type: 'open-probe', probeId: firstProbeId })).toBe(solved);
  });
});
