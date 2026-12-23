import { describe, expect, it } from 'vitest';
import { levels } from '../bug-hunt/catalog.ts';
import { lessons, lessonsIn } from './catalog.ts';
import { parseLesson } from './lesson.ts';
import { trackIds } from './tracks.ts';

describe('parseLesson', () => {
  it('splits prose from examples and keeps them in order', () => {
    const parts = parseLesson(
      'Hello `there`.\n\n```ts\nconsole.log(1);\n```\n\n```output\n1\n```\n\n## After\n',
      'ts',
    );
    expect(parts).toEqual([
      { kind: 'prose', html: '<p>Hello <code>there</code>.</p>\n' },
      { kind: 'example', code: 'console.log(1);', output: '1' },
      { kind: 'prose', html: '<h2>After</h2>\n' },
    ]);
  });

  it.each([
    ['without an output', '```ts\nlet a = 1;\n```\n\nText'],
    ['in another language', '```js\nlet a = 1;\n```\n\n```output\n1\n```'],
    ['that is only an output', '```output\n1\n```'],
  ])('refuses a code block %s', (_name, markdown) => {
    expect(() => parseLesson(markdown, 'ts')).toThrow(/with its output after it/);
  });
});

describe('the lessons', () => {
  it.each(trackIds)('count up from 1 in the %s track', (track) => {
    const orders = lessonsIn(track).map(({ order }) => order);
    expect(orders).toEqual(orders.map((_order, index) => index + 1));
    expect(orders.length).toBeGreaterThan(0);
  });

  it('never name a Level', () => {
    const text = JSON.stringify(lessons);
    expect(levels.filter(({ id, title }) => text.includes(title) || text.includes(id))).toEqual([]);
  });
});
