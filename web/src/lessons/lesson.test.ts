import { describe, expect, it } from 'vitest';
import { levels } from '../bug-hunt/catalog.ts';
import { colorCode } from '../editor/colorCode.ts';
import { getsNoEasier } from '../learn/depth.ts';
import { lessons, lessonsIn } from './catalog.ts';
import { opensWithDefinition } from './definition.ts';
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

  it.each(['walkthrough', 'experiment'])('keeps the name in a %s block', (kind) => {
    const kinds = parseLesson(`One\n\n\`\`\`${kind}\nswap\n\`\`\`\n\nTwo`, {
      codeBlock: 'ts',
      language: 'typescript',
    });
    expect(kinds).toEqual([
      { kind: 'prose', html: '<p>One</p>\n' },
      { kind, name: 'swap' },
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

  it.each(trackIds)('go through every %s stage in order', (track) => {
    const stageIds = findTrack(track).stages.map(({ id }) => id);
    const used = lessonsIn(track).map(({ stage }) => stage);
    // Taking out repeats leaves the stages themselves, unless one is missing, unknown or split up.
    expect(used.filter((stage, index) => stage !== used[index - 1])).toEqual(stageIds);
  });

  it.each(trackIds)('start with the basics of %s and get no easier', (track) => {
    const order = findTrack(track).stages.map(({ depth }) => depth);
    expect(order[0]).toBe('basics');
    expect(getsNoEasier(order)).toBe(true);
  });

  it('only build on lessons that come before them in the same track', () => {
    for (const { id, track, order, buildsOn } of lessons) {
      const earlier = lessonsIn(track).filter((lesson) => lesson.order < order);
      const unknown = buildsOn.filter((wanted) => !earlier.some((lesson) => lesson.id === wanted));
      expect(unknown, id).toEqual([]);
    }
  });

  it('open with a definition, so the first line says what the thing is', async () => {
    const openings = await Promise.all(
      lessons.map(async (lesson) => ({ id: lesson.id, first: (await loadLessonParts(lesson))[0] })),
    );
    const without = openings.filter(
      ({ first }) => first?.kind !== 'prose' || !opensWithDefinition(first.html),
    );
    expect(without.map(({ id }) => id)).toEqual([]);
  });

  it('name every column of their tables', async () => {
    const parts = await Promise.all(
      lessons.map(async (lesson) => [lesson.id, JSON.stringify(await loadLessonParts(lesson))]),
    );
    expect(parts.filter(([, html]) => html?.includes('<th></th>')).map(([id]) => id)).toEqual([]);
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
