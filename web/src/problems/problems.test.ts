import { describe, expect, it } from 'vitest';
import { conceptIds, relatedBy } from '../concepts/concepts.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { incidents } from '../incidents/catalog.ts';
import { lessons } from '../lessons/catalog.ts';
import { allPassed } from '../runner/project.ts';
import { runInPlace } from '../runner/runInPlace.ts';
import { problems } from './catalog.ts';
import { wholeProblems } from '../test/problems.ts';
import { projectFor } from './problem.ts';

/** Only the tests need these, so the site never downloads them. */
const nearMissCode = import.meta.glob<string>('../../../problems/*/near-misses/*.ts', {
  eager: true,
  query: '?raw',
  import: 'default',
});

/**
 * Some of these wait on real timers, over and over: once for the solution and once for each
 * near-miss. On a busy machine that takes longer than the five seconds a test normally gets.
 */
const timeLimit = 30_000;

describe('the coding problems in the browser runner', () => {
  // One at a time, because Node can run timers out of order when Problems share them on a busy
  // machine. It handles every overdue timer of one length before the next length, whichever was due first.
  it.each(wholeProblems.map((problem) => [problem.id, problem] as const))(
    'accepts the solution to %s and nothing else',
    async (id, problem) => {
      const solved = await runInPlace(projectFor(problem, problem.solution));
      expect(solved.tests.filter((test) => !test.passed)).toEqual([]);
      expect(allPassed(solved)).toBe(true);
      expect(Object.keys(problem.testHints).toSorted()).toEqual(
        solved.tests.map(({ name }) => name).toSorted(),
      );

      expect(allPassed(await runInPlace(projectFor(problem, problem.starter)))).toBe(false);
      for (const nearMiss of problem.nearMisses) {
        const code = nearMissCode[`../../../problems/${id}/near-misses/${nearMiss.id}.ts`];
        const { tests } = await runInPlace(projectFor(problem, code ?? ''));
        expect(tests.some((test) => !test.passed)).toBe(true);
      }
    },
    timeLimit,
  );
});

describe('concepts', () => {
  it('are all used by a lesson, a Problem, a Level or an Incident', () => {
    const everything = [...lessons, ...problems, ...levels, ...incidents];
    const unused = conceptIds.filter((id) => relatedBy([id], everything).length < 1);
    expect(unused).toEqual([]);
  });
});

describe('the question about time and space complexity', () => {
  const heading = '### Time and space complexity';
  const asked = wholeProblems.filter(({ approach }) => approach.includes(heading));

  it('is there after most Problems', () => {
    expect(asked.length).toBeGreaterThanOrEqual(18);
  });

  it.each(asked.map(({ id, approach }) => [id, approach] as const))(
    'has a time, a space and a follow-up in %s',
    (_id, approach) => {
      const section = approach.split(heading)[1];
      expect(section).toMatch(/\*\*what's the time and space complexity\?\*\* .+: \*\*.+\?\*\*\n/);
      const [question, answer] =
        section?.split('<summary>What a good answer covers</summary>') ?? [];
      expect(question).not.toContain('O(');
      expect(answer).toMatch(
        /- \*\*Time:\*\* `?.*O\(.+\n- \*\*Space:\*\* .*O\(.+\n- \*\*The follow-up:\*\* /,
      );
    },
  );
});

describe('the question at the end of a Problem', () => {
  const complexity = '### Time and space complexity';
  const followUp = '### A follow-up question';

  it.each(wholeProblems.map(({ id, approach }) => [id, approach] as const))(
    'comes last in %s, with its points folded away',
    (_id, approach) => {
      const last = approach.slice(approach.lastIndexOf('\n### ') + 1);
      const isFollowUp = last.startsWith(followUp);
      expect(isFollowUp || last.startsWith(complexity)).toBe(true);
      expect(last).toMatch(/\?\*\*\n\n<details>\n<summary>What a good answer covers<\/summary>/);
      expect(last.trimEnd()).toMatch(/<\/details>$/);
    },
  );
});
