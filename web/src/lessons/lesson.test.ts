import { describe, expect, it } from 'vitest';
import { levels } from '../bug-hunt/catalog.ts';
import { colorCode } from '../editor/colorCode.ts';
import { lessons, lessonsIn } from './catalog.ts';
import { parseLesson } from './lesson.ts';
import { loadLessonParts } from './loadLessonParts.ts';
import { findTrack, trackIds } from './tracks.ts';

describe('parseLesson', () => {
  it('splits prose from examples and keeps them in order', () => {
    const parts = parseLesson(
      'Hello `there`.\n\n```ts\nconsole.log(1);\n```\n\n```output\n1\n```\n\n## After\n',
      { codeBlock: 'ts', language: 'typescript' },
    );
    expect(parts).toEqual([
      { kind: 'prose', html: '<p>Hello <code>there</code>.</p>\n' },
      {
        kind: 'example',
        code: 'console.log(1);',
        colored: colorCode('console.log(1);', 'typescript'),
        output: '1',
      },
      { kind: 'prose', html: '<h2>After</h2>\n' },
    ]);
  });

  it('keeps the name of a drawing where the text asks for it', () => {
    const kinds = parseLesson('One\n\n```walkthrough\nswap\n```\n\nTwo', {
      codeBlock: 'ts',
      language: 'typescript',
    });
    expect(kinds).toEqual([
      { kind: 'prose', html: '<p>One</p>\n' },
      { kind: 'walkthrough', name: 'swap' },
      { kind: 'prose', html: '<p>Two</p>\n' },
    ]);
  });

  it.each([
    ['without an output', '```ts\nlet a = 1;\n```\n\nText'],
    ['in another language', '```js\nlet a = 1;\n```\n\n```output\n1\n```'],
    ['that is only an output', '```output\n1\n```'],
  ])('refuses a code block %s', (_name, markdown) => {
    expect(() => parseLesson(markdown, { codeBlock: 'ts', language: 'typescript' })).toThrow(
      /with its output after it/,
    );
  });
});

describe('the lessons', () => {
  it.each(trackIds)('count up from 1 in the %s track', (track) => {
    const orders = lessonsIn(track).map(({ order }) => order);
    expect(orders).toEqual(orders.map((_order, index) => index + 1));
    expect(orders.length).toBeGreaterThan(0);
  });

  it.each(trackIds)('go through the %s stages in order', (track) => {
    const stageIds = (findTrack(track).stages ?? []).map(({ id }) => id);
    const places = lessonsIn(track).map(({ stage }) => (stage ? stageIds.indexOf(stage) : -1));
    // Every lesson has a known stage, or the track has none at all.
    expect(places.every((place) => (stageIds.length > 0 ? place >= 0 : place === -1))).toBe(true);
    expect(places).toEqual(places.toSorted((a, b) => a - b));
  });

  it('only build on lessons that come before them in the same track', () => {
    for (const { id, track, order, buildsOn } of lessons) {
      const earlier = lessonsIn(track).filter((lesson) => lesson.order < order);
      const unknown = buildsOn.filter((wanted) => !earlier.some((lesson) => lesson.id === wanted));
      expect(unknown, id).toEqual([]);
    }
  });

  it('only link to lessons that exist', async () => {
    const texts = await Promise.all(lessons.map(loadLessonParts));
    const links = [...JSON.stringify(texts).matchAll(/#\/lessons\/([a-z0-9-]+)/g)];
    const ids = lessons.map(({ id }) => id);
    expect(links.map(([, id]) => id).filter((id) => !id || !ids.includes(id))).toEqual([]);
  });

  it('never name a Level', async () => {
    const texts = await Promise.all(lessons.map(loadLessonParts));
    const text = JSON.stringify([lessons, texts]);
    expect(levels.filter(({ id, title }) => text.includes(title) || text.includes(id))).toEqual([]);
  });
});
