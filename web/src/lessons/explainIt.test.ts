import { describe, expect, it } from 'vitest';
import { explainIt } from './explainIt.ts';

const texts = import.meta.glob<string>(
  ['../../../lessons/*/lesson.md', '../../../dsa/*/explain.md'],
  { query: '?raw', import: 'default', eager: true },
);

const section = (body: string) => `Some text.\n\n## Explain it\n\n${body}`;
const asks = 'Answer out loud before you open the points: **why is `x` 1?**\n\n';
const points =
  '<details>\n<summary>Points</summary>\n\n- One, with `code`.\n- Two.\n\n</details>\n';

describe('explainIt', () => {
  it('gives the question and its points as Markdown', () => {
    expect(explainIt(section(asks + points))).toEqual({
      question: 'why is `x` 1?',
      points: ['One, with `code`.', 'Two.'],
    });
  });

  it('gives null for a lesson without the section', () => {
    expect(explainIt('Some text.\n\n- A list.\n')).toBeNull();
  });

  it('stops at the next heading', () => {
    expect(() => explainIt(section(`${asks}## Next\n\n- Not a point.\n`))).toThrow(/needs/);
  });

  it.each([
    ['no question', points],
    ['no points', asks],
  ])('refuses a section with %s', (_name, body) => {
    expect(() => explainIt(section(body))).toThrow('needs a question and a list of points');
  });
});

describe('the questions in the lessons and topics', () => {
  const questions = Object.values(texts).flatMap((text) => explainIt(text) ?? []);

  it('have three to six points each', () => {
    const others = questions.filter(({ points }) => points.length < 3 || points.length > 6);
    expect(others.map(({ question }) => question)).toEqual([]);
  });

  it('are all different', () => {
    const asked = questions.map(({ question }) => question);
    expect(new Set(asked).size).toBe(asked.length);
  });
});
