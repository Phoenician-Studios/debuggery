import { isCause, isSameLine, type LineRef } from '../bug-hunt/round.ts';
import type { IncidentRecording, Prevention } from '../catalog/incidentRecording.ts';
import { scoreInvestigation } from './scoring.ts';

/** The three questions an incident asks, in order, and then it's over. */
export type Stage = 'find-the-cause' | 'pick-the-fix' | 'prevent-it' | 'resolved';

export type Move =
  | 'hint'
  | 'lead'
  | 'wrong-line'
  | 'right-line'
  | 'wrong-fix'
  | 'right-fix'
  | `prevention-${Prevention['worth']}`;

/** A piece of evidence the player kept, such as a log line. Pins are never scored. */
export interface Pin {
  id: string;
  /** Where it came from, such as "Logs". */
  source: string;
  text: string;
}

export interface Investigation {
  stage: Stage;
  hintsOpened: number;
  wrongLines: readonly LineRef[];
  wrongFixIds: readonly string[];
  preventionId: string | null;
  pins: readonly Pin[];
  moves: readonly Move[];
  /** What the incident answered to the latest guess, if it had something to say. */
  reply: string | null;
}

export type InvestigationAction =
  | { type: 'open-hint' }
  | { type: 'accuse-line'; line: LineRef }
  | { type: 'choose-fix'; fixId: string }
  | { type: 'choose-prevention'; preventionId: string }
  | { type: 'toggle-pin'; pin: Pin };

export const newInvestigation: Investigation = {
  stage: 'find-the-cause',
  hintsOpened: 0,
  wrongLines: [],
  wrongFixIds: [],
  preventionId: null,
  pins: [],
  moves: [],
  reply: null,
};

/** Applies one player action. Actions that make no sense at the current stage are ignored. */
export function investigate(
  incident: IncidentRecording,
  state: Investigation,
  action: InvestigationAction,
): Investigation {
  switch (action.type) {
    case 'open-hint':
      return openHint(incident, state);
    case 'accuse-line':
      return accuseLine(incident, state, action.line);
    case 'choose-fix':
      return chooseFix(incident, state, action.fixId);
    case 'choose-prevention':
      return choosePrevention(incident, state, action.preventionId);
    case 'toggle-pin':
      return togglePin(state, action.pin);
  }
}

/** Does everything the player did again, from the start. */
export function replay(
  incident: IncidentRecording,
  actions: readonly InvestigationAction[],
): Investigation {
  return actions.reduce((state, action) => investigate(incident, state, action), newInvestigation);
}

export function currentScore({ moves }: Investigation): number {
  return scoreInvestigation(moves);
}

/** The fix the player picked last, while the step that follows from it is still open. */
export function latestFix(
  { fixes }: Pick<IncidentRecording, 'fixes'>,
  { stage, wrongFixIds }: Pick<Investigation, 'stage' | 'wrongFixIds'>,
): IncidentRecording['fixes'][number] | undefined {
  if (stage === 'prevent-it') return fixes.find(({ correct }) => correct);
  if (stage === 'pick-the-fix') return fixes.find(({ id }) => id === wrongFixIds.at(-1));
  return undefined;
}

export function isPinned({ pins }: Pick<Investigation, 'pins'>, pinId: string): boolean {
  return pins.some(({ id }) => id === pinId);
}

function withMove(
  state: Investigation,
  move: Move,
  changes: Partial<Investigation> = {},
): Investigation {
  return { ...state, reply: null, ...changes, moves: [...state.moves, move] };
}

/** The hints are about finding the cause, so there are none to open after that. */
function openHint(incident: IncidentRecording, state: Investigation): Investigation {
  if (state.stage !== 'find-the-cause' || state.hintsOpened >= incident.hints.length) return state;
  return withMove(state, 'hint', { hintsOpened: state.hintsOpened + 1 });
}

function accuseLine(
  incident: IncidentRecording,
  state: Investigation,
  line: LineRef,
): Investigation {
  if (state.stage !== 'find-the-cause') return state;
  if (isCause(line, incident)) {
    return withMove(state, 'right-line', { stage: 'pick-the-fix' });
  }
  if (state.wrongLines.some((wrong) => isSameLine(wrong, line))) return state;
  const wrongLines = [...state.wrongLines, line];
  const lead = incident.leads.find((each) => isSameLine(each, line));
  return lead
    ? withMove(state, 'lead', { wrongLines, reply: lead.reply })
    : withMove(state, 'wrong-line', { wrongLines });
}

function chooseFix(incident: IncidentRecording, state: Investigation, fixId: string) {
  const fix = incident.fixes.find(({ id }) => id === fixId);
  if (state.stage !== 'pick-the-fix' || !fix || state.wrongFixIds.includes(fixId)) return state;
  return fix.correct
    ? withMove(state, 'right-fix', { stage: 'prevent-it', reply: fix.result })
    : withMove(state, 'wrong-fix', {
        wrongFixIds: [...state.wrongFixIds, fixId],
        reply: fix.result,
      });
}

/** There's one pick, because more than one answer is worth doing. The debrief compares them. */
function choosePrevention(
  incident: IncidentRecording,
  state: Investigation,
  preventionId: string,
): Investigation {
  const prevention = incident.preventions.find(({ id }) => id === preventionId);
  if (state.stage !== 'prevent-it' || !prevention) return state;
  return withMove(state, `prevention-${prevention.worth}`, { stage: 'resolved', preventionId });
}

function togglePin(state: Investigation, pin: Pin): Investigation {
  const pins = isPinned(state, pin.id)
    ? state.pins.filter(({ id }) => id !== pin.id)
    : [...state.pins, pin];
  return { ...state, pins };
}
