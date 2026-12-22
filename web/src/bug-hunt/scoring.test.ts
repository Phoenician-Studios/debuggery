import { describe, expect, it } from 'vitest';
import { scoreRound } from './scoring.ts';

describe('scoreRound', () => {
  it('gives full marks for a clean solve', () => {
    expect(scoreRound({ probesOpened: 0, wrongLines: 0, wrongFixes: 0 })).toBe(100);
  });

  it('charges for each probe, wrong line and wrong fix', () => {
    expect(scoreRound({ probesOpened: 2, wrongLines: 1, wrongFixes: 1 })).toBe(45);
  });

  it('never drops below the minimum', () => {
    expect(scoreRound({ probesOpened: 9, wrongLines: 9, wrongFixes: 9 })).toBe(10);
  });
});
