import { describe, expect, it } from 'vitest';
import { conceptIds, relatedBy } from '../concepts/concepts.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { incidents } from '../incidents/catalog.ts';
import { lessons } from '../lessons/catalog.ts';
import { allPassed } from '../runner/project.ts';
import { runInPlace } from '../runner/runInPlace.ts';
import { complexityTitle, splitApproach } from './lastQuestion.ts';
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

describe('the question at the end of a Problem', () => {
  const asked = wholeProblems.map(({ id, approach }) => [id, splitApproach(approach)] as const);

  it.each(asked)('has its points folded away in %s', (_id, { question }) => {
    expect(question?.text).toMatch(
      /\?\*\*\n\n<details>\n<summary>What a good answer covers<\/summary>/,
    );
    expect(question?.text.trimEnd()).toMatch(/<\/details>$/);
  });

  const aboutComplexity = asked.flatMap(([id, { question }]) =>
    question?.title === complexityTitle ? [[id, question.text] as const] : [],
  );

  it('is about complexity after most Problems', () => {
    expect(aboutComplexity.length).toBeGreaterThanOrEqual(18);
  });

  it.each(aboutComplexity)('has a time, a space and a follow-up in %s', (_id, text) => {
    expect(text).toMatch(/\*\*what's the time and space complexity\?\*\* .+: \*\*.+\?\*\*\n/);
    const [question, answer] = text.split('<summary>What a good answer covers</summary>');
    expect(question).not.toContain('O(');
    expect(answer).toMatch(
      /- \*\*Time:\*\* `?.*O\(.+\n- \*\*Space:\*\* .*O\(.+\n- \*\*The follow-up:\*\* /,
    );
  });
});
