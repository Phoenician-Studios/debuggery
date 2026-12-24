import { describe, expect, it } from 'vitest';
import { chargesFor, scoreRound } from './scoring.ts';

describe('scoreRound', () => {
  it('gives full marks for a clean solve', () => {
    expect(scoreRound({ probesOpened: 0, leads: 0, wrongLines: 0, wrongFixes: 0 })).toBe(100);
  });

  it('charges for each probe, lead, wrong line and wrong fix', () => {
    expect(scoreRound({ probesOpened: 2, leads: 1, wrongLines: 1, wrongFixes: 1 })).toBe(40);
  });

  it('never drops below the minimum', () => {
    expect(scoreRound({ probesOpened: 9, leads: 0, wrongLines: 9, wrongFixes: 9 })).toBe(10);
  });
});

describe('chargesFor', () => {
  it('says what each kind of help or mistake cost', () => {
    expect(chargesFor({ probesOpened: 2, leads: 2, wrongLines: 2, wrongFixes: 2 })).toEqual([
      { what: '2 values inspected', points: 20 },
      { what: '2 reasonable guesses', points: 10 },
      { what: '2 wrong lines', points: 30 },
      { what: '2 wrong fixes', points: 40 },
    ]);
  });

  it('leaves out what cost nothing', () => {
    expect(chargesFor({ probesOpened: 0, leads: 0, wrongLines: 0, wrongFixes: 1 })).toEqual([
      { what: '1 wrong fix', points: 20 },
    ]);
  });
});
