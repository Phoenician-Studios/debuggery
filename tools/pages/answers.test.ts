import { expect, it } from 'vitest';
import { answersOn, type Answers } from './answers.ts';

const starter = 'export function limit(calls: number) {\n}\n';

const answers: Answers = {
  names: ['Token bucket', 'refill', 'throttle'],
  neededWords: [],
  texts: ['Give each caller a **budget** of `calls`. Take one away every time!', 'Write `limit`.'],
  code: 'export function limit(calls: number) {\n  let left = calls * 2;\n  return () => left-- > 0;\n}\n',
  given: ['Write `limit`.', starter],
};

const task =
  '<p>Write <code>limit</code>.</p><pre><b>export function</b> limit(calls: number) {\n}</pre>';

it('finds nothing on a page that only sets the task', () => {
  expect(answersOn(`<main>${task}</main>`, answers)).toEqual([]);
});

it.each([
  ['a name, whatever its case', '<p>It’s a token\n bucket.</p>', 'Token bucket'],
  ['a name in a link', '<a href="/lessons/token-bucket">Read this first</a>', 'Token bucket'],
  ['a name for screen readers', '<a aria-label="Next: Refill the machine">Next</a>', 'refill'],
  ['a name at the end of a paragraph', '<p>Wait for the refill</p><p>Then go.</p>', 'refill'],
  [
    'a sentence, without its Markdown',
    '<li>Give each caller a <strong>budget</strong> of <code>calls</code>.</li>',
    'Give each caller a budget of calls.',
  ],
  [
    'a line of the solution, colored',
    '<pre>  <b>return</b> () =&gt; left-- &gt; 0;</pre>',
    'return () => left-- > 0;',
  ],
])('finds %s', (_, html, answer) => {
  expect(answersOn(`<main>${task}${html}</main>`, answers)).toEqual([answer]);
});

it('leaves out longer words, and what only scripts and styles see', () => {
  const html = '<SCRIPT>throttle()</SCRIPT ><style>.refill {}</style><p>He was throttled.</p>';
  expect(answersOn(html, answers)).toEqual([]);
});

it('lets a page use a word that it needs', () => {
  const throttle = '<p>Write <code>throttle</code>.</p>';
  expect(answersOn(throttle, answers)).toEqual(['throttle']);
  expect(answersOn(throttle, { ...answers, neededWords: ['throttle'] })).toEqual([]);
});

it.each([
  ['isn’t on the page any more', 'throttle'],
  ['isn’t one of the names', 'speed'],
])('refuses a word on that list that %s', (_, word) => {
  expect(() => answersOn(task, { ...answers, neededWords: [word] })).toThrow(
    `“${word}” doesn’t need to be allowed`,
  );
});
