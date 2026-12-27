import { describe, expect, it } from 'vitest';
import libraries from 'virtual:typescript-libs';
import { wholeProblems } from '../test/problems.ts';
import { createTypeChecker } from './createTypeChecker.ts';

const checkTypes = createTypeChecker(libraries);

describe('checking types', () => {
  it("gives the place, the line and TypeScript's own message", () => {
    const code = "const name = 'Ada';\nconst age: number = name;";
    const [error, ...others] = checkTypes(code);
    expect(others).toEqual([]);
    expect(error).toMatchObject({
      line: 2,
      message: "Type 'string' is not assignable to type 'number'.",
    });
    expect(code.slice(error?.from, error?.to)).toBe('age');
  });

  it('forgets the last code it saw', () => {
    expect(checkTypes('missing();')).toHaveLength(1);
    expect(checkTypes('const missing = () => 1;\nmissing();')).toEqual([]);
  });

  it('reports only what does not parse until the code does', () => {
    const errors = checkTypes('const a: number = "text";\nconst b = (;');
    expect(errors.map(({ line }) => line)).toEqual([2]);
  });

  it('knows what the runner offers: the browser, timers and await at the top level', () => {
    const code = `const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      await pause(1);
      console.log([3, 1].toSorted(), new AbortController().signal);`;
    expect(checkTypes(code)).toEqual([]);
  });

  it.each(wholeProblems.filter(({ language }) => language === 'typescript'))(
    'has no complaints about the code we give out for $id',
    (problem) => {
      expect(checkTypes(problem.starter)).toEqual([]);
      expect(checkTypes(problem.solution)).toEqual([]);
    },
  );
});
