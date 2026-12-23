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

  it('ignores everything once solved', () => {
    const solved = play(
      { type: 'accuse-line', line: faultLine },
      { type: 'choose-fix', fixId: correctFix.id },
    );
    expect(playMove(level, solved, { type: 'open-probe', probeId: firstProbeId })).toBe(solved);
  });
});
