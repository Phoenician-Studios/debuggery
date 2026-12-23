import { describe, expect, it } from 'vitest';
import { levels } from '../bug-hunt/catalog.ts';
import { lessons } from './catalog.ts';
import { parseLesson } from './lesson.ts';

describe('parseLesson', () => {
  it('splits prose from examples and keeps them in order', () => {
    const parts = parseLesson(
      'Hello `there`.\n\n```ts\nconsole.log(1);\n```\n\n```output\n1\n```\n\n## After\n',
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
    expect(() => parseLesson(markdown)).toThrow(/needs its output/);
  });
});

describe('the lessons', () => {
  it('each have an order of their own', () => {
    expect(new Set(lessons.map(({ order }) => order)).size).toBe(lessons.length);
  });

  it('never name a Level', () => {
    const text = JSON.stringify(lessons);
    expect(levels.filter(({ id, title }) => text.includes(title) || text.includes(id))).toEqual([]);
  });
});
