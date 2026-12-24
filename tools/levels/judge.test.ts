import { describe, expect, it } from 'vitest';
import { judgeRuns } from './judge.ts';
import type { LevelSpec } from './spec.ts';

const spec: LevelSpec = {
  id: 'demo',
  title: 'Demo',
  language: 'javascript',
  stack: 'Node',
  difficulty: 'easy',
  topics: [],
  concepts: ['arrays'],
  lessons: [],
  minutes: 4,
  bugReport: 'It breaks.',
  show: ['src/a.js'],
  fixes: [
    { id: 'right', summary: 'Right', snippet: 'a', correct: true },
    { id: 'wrong', summary: 'Wrong', snippet: 'b', correct: false },
  ],
  explanation: 'Because.',
  bestPractice: 'Do it right.',
};

describe('judgeRuns', () => {
  it('accepts a sound Level', () => {
    expect(
      judgeRuns(spec, { buggyPassed: false, fixPassed: { right: true, wrong: false } }),
    ).toEqual([]);
  });

  it('fails when the bug does not reproduce', () => {
    const problems = judgeRuns(spec, {
      buggyPassed: true,
      fixPassed: { right: true, wrong: false },
    });
    expect(problems).toEqual([expect.stringContaining("the bug doesn't reproduce")]);
  });

  it('fails when a wrong Fix option passes', () => {
    const problems = judgeRuns(spec, {
      buggyPassed: false,
      fixPassed: { right: true, wrong: true },
    });
    expect(problems).toEqual([expect.stringContaining('"wrong" passes the tests')]);
  });

  it('fails when the correct Fix option fails', () => {
    const problems = judgeRuns(spec, {
      buggyPassed: false,
      fixPassed: { right: false, wrong: false },
    });
    expect(problems).toEqual([expect.stringContaining('correct Fix option "right" fails')]);
  });

  it('fails when a Fix option was never run', () => {
    const problems = judgeRuns(spec, { buggyPassed: false, fixPassed: { right: true } });
    expect(problems).toEqual([expect.stringContaining('"wrong" was never run')]);
  });
});
