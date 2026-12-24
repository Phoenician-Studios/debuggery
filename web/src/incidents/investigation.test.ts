import { describe, expect, it } from 'vitest';
import {
  currentScore,
  isPinned,
  latestFix,
  newInvestigation,
  replay,
  type InvestigationAction,
} from './investigation.ts';
import { loadIncident } from './loadIncident.ts';
import { minimumScore } from './scoring.ts';

const incident = await loadIncident('charged-twice');
const play = (...actions: InvestigationAction[]) => replay(incident, actions);

const rightLine: InvestigationAction = { type: 'accuse-line', line: incident.fault };
const rightFix: InvestigationAction = { type: 'choose-fix', fixId: 'key-per-order' };
const wrongFix: InvestigationAction = { type: 'choose-fix', fixId: 'restore-timeout' };
const prevent = (preventionId: string): InvestigationAction => ({
  type: 'choose-prevention',
  preventionId,
});
const accuse = (line: number): InvestigationAction => ({
  type: 'accuse-line',
  line: { file: 'src/checkout.ts', line },
});

describe('investigate', () => {
  it('goes from the cause to the fix to the prevention', () => {
    expect(play().stage).toBe('find-the-cause');
    expect(play(rightLine).stage).toBe('pick-the-fix');
    expect(play(rightLine, rightFix).stage).toBe('prevent-it');
    const resolved = play(rightLine, rightFix, prevent('lost-answer-test'));
    expect(resolved).toMatchObject({ stage: 'resolved', preventionId: 'lost-answer-test' });
    expect(currentScore(resolved)).toBe(100);
  });

  it('answers a believable wrong line, and charges less for it than for any other', () => {
    const [lead] = incident.leads;
    if (!lead) throw new Error('charged-twice needs a lead');
    const followed = play({ type: 'accuse-line', line: lead });
    expect(followed.reply).toBe(lead.reply);
    expect(currentScore(followed)).toBe(95);

    const guessed = play(accuse(1));
    expect(guessed.reply).toBeNull();
    expect(currentScore(guessed)).toBe(90);
  });

  it('counts the rest of the faulty statement as the cause', () => {
    const { file } = incident.fault;
    const lines = incident.files.find(({ path }) => path === file)?.lines ?? [];
    const line = lines.findIndex((code) => code.includes('provider.charge({')) + 1;
    const state = play({ type: 'accuse-line', line: { file, line } });
    expect(state.stage).toBe('pick-the-fix');
    expect(currentScore(state)).toBe(100);
  });

  it('charges once for the same wrong line or fix', () => {
    expect(currentScore(play(accuse(1), accuse(1)))).toBe(90);
    expect(currentScore(play(rightLine, wrongFix, wrongFix))).toBe(85);
  });

  it('says why a wrong fix fails and lets the player try again', () => {
    const state = play(rightLine, wrongFix);
    expect(state).toMatchObject({ stage: 'pick-the-fix', wrongFixIds: ['restore-timeout'] });
    expect(state.reply).toContain('still pays twice');
  });

  it('gives points for more than one prevention', () => {
    const scoreWith = (id: string) => currentScore(play(rightLine, rightFix, prevent(id)));
    expect(scoreWith('double-charge-alert')).toBe(95);
    expect(scoreWith('no-retries')).toBe(85);
  });

  it('opens hints for free, one at a time, until there are none left', () => {
    const hint: InvestigationAction = { type: 'open-hint' };
    const state = play(hint, hint, hint, hint);
    expect(state.hintsOpened).toBe(incident.hints.length);
    expect(currentScore(state)).toBe(100);
  });

  it('pins and unpins evidence without scoring it', () => {
    const pin = { id: 'log 1', source: 'Logs', text: 'order placed' };
    const pinned = play({ type: 'toggle-pin', pin });
    expect(isPinned(pinned, pin.id)).toBe(true);
    expect(pinned.moves).toEqual([]);
    const unpinned = play({ type: 'toggle-pin', pin }, { type: 'toggle-pin', pin });
    expect(isPinned(unpinned, pin.id)).toBe(false);
  });

  it('knows which fix was tried last, until the incident is resolved', () => {
    const idAfter = (...actions: InvestigationAction[]) =>
      latestFix(incident, play(...actions))?.id;
    expect(idAfter(rightLine)).toBeUndefined();
    expect(idAfter(rightLine, wrongFix)).toBe('restore-timeout');
    expect(idAfter(rightLine, wrongFix, rightFix)).toBe('key-per-order');
    expect(idAfter(rightLine, rightFix, prevent('lost-answer-test'))).toBeUndefined();
  });

  it('ignores moves from another step, and choices that do not exist', () => {
    expect(play(rightFix)).toEqual(newInvestigation);
    expect(play(prevent('lost-answer-test'))).toEqual(newInvestigation);
    const fixing = play(rightLine);
    expect(play(rightLine, { type: 'choose-fix', fixId: 'nope' })).toEqual(fixing);
    expect(play(rightLine, rightLine, { type: 'open-hint' })).toEqual(fixing);
  });

  it('always leaves something for getting to the end', () => {
    const wrongGuesses = Array.from({ length: 12 }, (_, index) => accuse(index + 1));
    expect(currentScore(play(...wrongGuesses))).toBe(minimumScore);
  });
});
