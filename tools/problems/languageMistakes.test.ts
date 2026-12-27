import { describe, expect, it } from 'vitest';
import { languageMistakes } from './languageMistakes.ts';

const reason = 'it’s about timers in the browser';

describe('languageMistakes', () => {
  it('accepts a solution in every language', () => {
    expect(languageMistakes(['java', 'python'], undefined)).toEqual([]);
  });

  it('accepts a reason for having only one in TypeScript', () => {
    expect(languageMistakes([], reason)).toEqual([]);
  });

  it.each([
    [[], ['there’s no solution in Java', 'there’s no solution in Python']],
    [['java'], ['there’s no solution in Python']],
  ] as const)('names the languages that are missing next to %j', (found, mistakes) => {
    expect(languageMistakes(found, undefined)).toEqual(mistakes);
  });

  it('refuses a reason when there are other solutions', () => {
    expect(languageMistakes(['java', 'python'], reason)).toEqual([
      'typeScriptOnly is there, and so is a solution in Java',
      'typeScriptOnly is there, and so is a solution in Python',
    ]);
  });
});
