import { describe, expect, it } from 'vitest';
import { languageMistakes } from './languageMistakes.ts';

const inTypeScript = { language: 'typescript' } as const;
const onlyInTypeScript = { ...inTypeScript, typeScriptOnly: 'it’s about timers in the browser' };
const inSql = { language: 'sql' } as const;

describe('languageMistakes', () => {
  it('accepts a solution in every language', () => {
    expect(languageMistakes(inTypeScript, ['java', 'python'])).toEqual([]);
  });

  it('accepts a reason for having only one in TypeScript', () => {
    expect(languageMistakes(onlyInTypeScript, [])).toEqual([]);
  });

  it.each([
    [[], ['there’s no solution in Java', 'there’s no solution in Python']],
    [['java'], ['there’s no solution in Python']],
  ] as const)('names the languages that are missing next to %j', (found, mistakes) => {
    expect(languageMistakes(inTypeScript, found)).toEqual(mistakes);
  });

  it('refuses a reason when there are other solutions', () => {
    expect(languageMistakes(onlyInTypeScript, ['java', 'python'])).toEqual([
      'typeScriptOnly is there, and so is a solution in Java',
      'typeScriptOnly is there, and so is a solution in Python',
    ]);
  });

  it('accepts a Problem in SQL that has only its own solution', () => {
    expect(languageMistakes(inSql, [])).toEqual([]);
  });

  it('refuses a solution in another language to a Problem in SQL', () => {
    expect(languageMistakes(inSql, ['java'])).toEqual([
      'it’s a Problem in SQL, and there’s a solution in Java',
    ]);
  });
});
