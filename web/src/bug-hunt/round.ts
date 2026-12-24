import type { Recording } from '../levels/recording.ts';
import { scoreRound, type RoundCosts } from './scoring.ts';
import type { WrittenFixVerdict } from './writtenFix.ts';

/**
 * A round has three stages. The player opens Probes and points at the line they think is
 * wrong. Once they find it, they pick a fix, or write one on Levels that run in the browser.
 * Once the fix is right, the Level is solved.
 */
export type RoundStage = 'find-the-line' | 'pick-the-fix' | 'solved';

/** What the player did, in order. The share card is drawn from this. */
export type RoundMove = 'probe' | 'lead' | 'wrong-line' | 'right-line' | 'wrong-fix' | 'right-fix';

export interface LineRef {
  file: string;
  line: number;
}

export interface RoundState {
  stage: RoundStage;
  openedProbeIds: readonly string[];
  wrongLines: readonly LineRef[];
  wrongFixIds: readonly string[];
  /** Code the player wrote that passed the Visible tests and failed a Hidden one. */
  missedWrittenFixes: readonly string[];
  /** The code that solved the Level, when the player wrote it rather than picked it. */
  writtenFix: string | null;
  moves: readonly RoundMove[];
  /** What the Level answers to the latest move, when that line has a reply of its own. */
  reply: string | null;
}

export type RoundAction =
  | { type: 'open-probe'; probeId: string }
  | { type: 'accuse-line'; line: LineRef }
  | { type: 'choose-fix'; fixId: string }
  | { type: 'test-written-fix'; code: string; verdict: WrittenFixVerdict };

export const newRound: RoundState = {
  stage: 'find-the-line',
  openedProbeIds: [],
  wrongLines: [],
  wrongFixIds: [],
  missedWrittenFixes: [],
  writtenFix: null,
  moves: [],
  reply: null,
};

/** Applies one player action. Actions that make no sense at the current stage are ignored. */
export function playMove(level: Recording, round: RoundState, action: RoundAction): RoundState {
  switch (action.type) {
    case 'open-probe':
      return openProbe(round, action.probeId);
    case 'accuse-line':
      return accuseLine(level, round, action.line);
    case 'choose-fix':
      return chooseFix(level, round, action.fixId);
    case 'test-written-fix':
      return testWrittenFix(round, action.code, action.verdict);
  }
}

export function costsOf(round: RoundState): RoundCosts {
  return {
    probesOpened: round.openedProbeIds.length,
    leads: countOf('lead', round),
    wrongLines: countOf('wrong-line', round),
    wrongFixes: round.wrongFixIds.length + round.missedWrittenFixes.length,
  };
}

function countOf(move: RoundMove, { moves }: RoundState): number {
  return moves.filter((each) => each === move).length;
}

/** What the round is worth if the player solves it now. */
export function currentScore(round: RoundState): number {
  return scoreRound(costsOf(round));
}

export function isSameLine(a: LineRef, b: LineRef): boolean {
  return a.file === b.file && a.line === b.line;
}

interface Cause {
  fault: LineRef;
  acceptedLines?: readonly LineRef[] | undefined;
}

/** True for the faulty line, and for the lines that belong to the same mistake. */
export function isCause(line: LineRef, { fault, acceptedLines = [] }: Cause): boolean {
  return [fault, ...acceptedLines].some((accepted) => isSameLine(accepted, line));
}

function openProbe(round: RoundState, probeId: string): RoundState {
  if (round.stage === 'solved' || round.openedProbeIds.includes(probeId)) return round;
  return {
    ...round,
    openedProbeIds: [...round.openedProbeIds, probeId],
    moves: [...round.moves, 'probe'],
    reply: null,
  };
}

function accuseLine(level: Recording, round: RoundState, line: LineRef): RoundState {
  if (round.stage !== 'find-the-line') return round;
  if (isSameLine(line, level.fault)) {
    return {
      ...round,
      stage: 'pick-the-fix',
      moves: [...round.moves, 'right-line'],
      reply: null,
    };
  }
  if (round.wrongLines.some((wrong) => isSameLine(wrong, line))) return round;
  const lead = level.leads?.find((each) => isSameLine(each, line));
  return {
    ...round,
    wrongLines: [...round.wrongLines, line],
    moves: [...round.moves, lead ? 'lead' : 'wrong-line'],
    reply: lead?.reply ?? null,
  };
}

function chooseFix(level: Recording, round: RoundState, fixId: string): RoundState {
  if (round.stage !== 'pick-the-fix') return round;
  const fix = level.fixes.find((option) => option.id === fixId);
  if (!fix) return round;
  if (fix.correct) return { ...round, stage: 'solved', moves: [...round.moves, 'right-fix'] };
  if (round.wrongFixIds.includes(fixId)) return round;
  return {
    ...round,
    wrongFixIds: [...round.wrongFixIds, fixId],
    moves: [...round.moves, 'wrong-fix'],
  };
}

/** Only a fix that passes the Visible tests counts. Anything short of that is still being written. */
function testWrittenFix(round: RoundState, code: string, verdict: WrittenFixVerdict): RoundState {
  if (round.stage !== 'pick-the-fix' || verdict === 'not-yet') return round;
  if (verdict === 'fixed') {
    return { ...round, stage: 'solved', writtenFix: code, moves: [...round.moves, 'right-fix'] };
  }
  // Running the same code again is checking, not another guess.
  if (round.missedWrittenFixes.includes(code)) return round;
  return {
    ...round,
    missedWrittenFixes: [...round.missedWrittenFixes, code],
    moves: [...round.moves, 'wrong-fix'],
  };
}
