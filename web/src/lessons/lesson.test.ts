import { describe, expect, it } from 'vitest';
import { lessons, lessonsIn } from '../catalog/lessons.ts';
import { levels } from '../catalog/levels.ts';
import { colorCode } from '../code/colorCode.ts';
import { colorFile } from '../code/colorFile.ts';
import { getsNoEasier } from '../subjects/depth.ts';
import { trackIds } from '../subjects/trackIds.ts';
import { findTrack } from '../subjects/tracks.ts';
import { opensWithDefinition } from './definition.ts';
import { experimentsIn, parseLesson } from './lesson.ts';
import { loadLessonParts } from './loadLessonParts.ts';

it('names the experiments in a lesson', () => {
  const experiment = { kind: 'experiment', name: 'retry-storm' } as const;
  expect(experimentsIn([{ kind: 'prose', html: '', sections: [] }, experiment])).toEqual([
    'retry-storm',
  ]);
});

describe('parseLesson', () => {
  it('splits prose from examples and keeps them in order', () => {
    const parts = parseLesson(
      'Hello `there`.\n\n```ts\nconsole.log(1);\n```\n\n```output\n1\n```\n\n## After that\n',
      { codeBlock: 'ts', language: 'typescript' },
    );
    expect(parts).toEqual([
      { kind: 'prose', html: '<p>Hello <code>there</code>.</p>\n', sections: [] },
      {
        kind: 'example',
        code: 'console.log(1);',
        colored: colorCode('console.log(1);', 'typescript'),
        output: '1',
      },
      {
        kind: 'prose',
        html: '<h2 id="section-after-that" tabindex="-1">After that</h2>\n',
        sections: [{ id: 'after-that', title: 'After that' }],
      },
    ]);
  });

  it.each(['walkthrough', 'experiment'])('keeps the name in a %s block', (kind) => {
    const kinds = parseLesson(`One\n\n\`\`\`${kind}\nswap\n\`\`\`\n\nTwo`, {
      codeBlock: 'ts',
      language: 'typescript',
    });
    expect(kinds).toEqual([
      { kind: 'prose', html: '<p>One</p>\n', sections: [] },
      { kind, name: 'swap' },
      { kind: 'prose', html: '<p>Two</p>\n', sections: [] },
    ]);
  });

  it("keeps the files of a project together, with the code that a reader shouldn't see", () => {
    const [part] = parseLesson(
      [
        '```java Trail.java\nrecord Trail(int km) {}\n```',
        '```java TrailTest.java\nclass TrailTest {}\n```',
        '```java hidden Http.java\nclass Http {}\n```',
        '```java hidden\nclass TrailsApp {}\n```',
        '```output\n✓ isLong()\n```',
      ].join('\n\n'),
      { codeBlock: 'java', language: 'java' },
    );
    const file = (name: string, code: string) => ({ name, code, colored: colorCode(code, 'java') });
    expect(part).toEqual({
      kind: 'project',
      files: [
        file('Trail.java', 'record Trail(int km) {}'),
        file('TrailTest.java', 'class TrailTest {}'),
      ],
      output: '✓ isLong()',
      hidden: [
        { name: 'Http.java', code: 'class Http {}' },
        { name: 'hidden', code: 'class TrailsApp {}' },
      ],
    });
  });

  it('takes files in the other languages of the track, each with its own colors', () => {
    const [part] = parseLesson(
      [
        '```html menu.html\n<nav>Menu</nav>\n```',
        '```css menu.css\nnav { color: teal; }\n```',
        '```ts hidden\nopen();\n```',
        '```output\nMenu\n```',
      ].join('\n\n'),
      { codeBlock: 'ts', language: 'typescript', otherLanguages: ['html', 'css'] },
    );
    const [html, css] = ['<nav>Menu</nav>', 'nav { color: teal; }'];
    expect(part).toMatchObject({
      files: [
        { name: 'menu.html', code: html, colored: colorFile(html, 'html') },
        { name: 'menu.css', code: css, colored: colorFile(css, 'css') },
      ],
      hidden: [{ name: 'hidden', code: 'open();' }],
    });
  });

  it('makes one change after another to the files of a project', () => {
    const [, first, second] = parseLesson(
      [
        '```ts total.ts\nlet total = 1;\ntotal += 1;\n```',
        '```ts hidden\nshow(total);\n```',
        '```output\n2\n```',
        '```diff total.ts\n-let total = 1;\n+let total = 5;\n```',
        '```output\n6\n```',
        '```diff total.ts\n let total = 5;\n+total *= 2;\n```',
        '```output\n11\n```',
      ].join('\n\n'),
      { codeBlock: 'ts', language: 'typescript' },
    );
    const project = (code: string) => [
      { name: 'total.ts', code },
      { name: 'hidden', code: 'show(total);' },
    ];
    expect(first).toEqual({
      kind: 'change',
      diff: { path: 'total.ts', lines: ['-let total = 1;', '+let total = 5;'] },
      output: '6',
      project: project('let total = 5;\ntotal += 1;'),
    });
    expect(second).toMatchObject({ project: project('let total = 5;\ntotal *= 2;\ntotal += 1;') });
  });

  it('refuses a change to a file that the example before it does not have', () => {
    const example = '```ts\nlet a = 1;\n```\n\n```output\n1\n```';
    const change = '```diff a.ts\n-let a = 1;\n+let a = 2;\n```\n\n```output\n2\n```';
    expect(() =>
      parseLesson(`${example}\n\n${change}`, { codeBlock: 'ts', language: 'typescript' }),
    ).toThrow(/doesn't fit one place in a.ts/);
  });

  describe('of a lesson in every language', () => {
    const format = { codeBlock: 'ts', language: 'typescript', inEveryLanguage: true } as const;
    const typescript = "console.log('Hello');";
    const java = 'void main() {\n    IO.println("Hello");\n}';
    const python = 'print("Hello")';
    const blocks = {
      ts: `\`\`\`ts\n${typescript}\n\`\`\``,
      java: `\`\`\`java\n${java}\n\`\`\``,
      python: `\`\`\`python\n${python}\n\`\`\``,
      output: '```output\nHello\n```',
    };

    it('keeps the three versions of an example together, with the output they share', () => {
      const markdown = ['Before', blocks.ts, blocks.java, blocks.python, blocks.output, 'After'];
      expect(parseLesson(markdown.join('\n\n'), format)).toEqual([
        { kind: 'prose', html: '<p>Before</p>\n', sections: [] },
        {
          kind: 'example-in-every-language',
          code: { typescript, java, python },
          colored: {
            typescript: colorCode(typescript, 'typescript'),
            java: colorCode(java, 'java'),
            python: colorCode(python, 'python'),
          },
          output: { typescript: 'Hello', java: 'Hello', python: 'Hello' },
        },
        { kind: 'prose', html: '<p>After</p>\n', sections: [] },
      ]);
    });

    it('keeps the output of each version, when they print different things', () => {
      const outputOf = (text: string) => `\`\`\`output\n${text}\n\`\`\``;
      const markdown = [
        blocks.ts,
        outputOf('from TypeScript'),
        blocks.java,
        outputOf('from Java'),
        blocks.python,
        outputOf('from Python'),
        'After',
      ];
      const [example, after] = parseLesson(markdown.join('\n\n'), format);
      expect(example).toMatchObject({
        code: { typescript, java, python },
        output: { typescript: 'from TypeScript', java: 'from Java', python: 'from Python' },
      });
      expect(after).toMatchObject({ html: '<p>After</p>\n' });
    });

    it('refuses the same output after each version', () => {
      const markdown = [
        blocks.ts,
        blocks.output,
        blocks.java,
        blocks.output,
        blocks.python,
        blocks.output,
      ];
      expect(() => parseLesson(markdown.join('\n\n'), format)).toThrow(
        'All versions of this example print the same, so they need one output, after the last',
      );
    });

    it("keeps an example in the track's own language apart from them", () => {
      const sql = { codeBlock: 'sql', language: 'sql', inEveryLanguage: true } as const;
      const query = '```sql\nselect 1 as one;\n```\n\n```output\n one\n-----\n 1\n```';
      const markdown = [query, blocks.ts, blocks.java, blocks.python, blocks.output];
      const parts = parseLesson(markdown.join('\n\n'), sql);
      expect(parts.map(({ kind }) => kind)).toEqual(['example', 'example-in-every-language']);
      expect(parts[0]).toMatchObject({ code: 'select 1 as one;', output: ' one\n-----\n 1' });
    });

    it.each([
      ['misses a language', [blocks.ts, blocks.python, blocks.output]],
      [
        'has its languages in another order',
        [blocks.java, blocks.ts, blocks.python, blocks.output],
      ],
      ['has no output', [blocks.ts, blocks.java, blocks.python, 'Text']],
      ['ends too early', [blocks.ts]],
      ['has an output for one language', [blocks.ts, blocks.output, blocks.java, blocks.python]],
      [
        'has an output for two languages',
        [blocks.ts, blocks.output, blocks.java, blocks.output, blocks.python],
      ],
    ])('refuses an example that %s', (_name, markdown) => {
      expect(() => parseLesson(markdown.join('\n\n'), format)).toThrow(
        'needs a block for each language (ts, java, python) and then one output',
      );
    });
  });

  it.each([
    ['without an output', '```ts\nlet a = 1;\n```\n\nText'],
    ['with a name and no output', '```ts a.ts\nlet a = 1;\n```\n\nText'],
    ['without a name in a project', '```ts a.ts\n```\n\n```ts\n```\n\n```output\n1\n```'],
    ['that is hidden and has no files', '```ts hidden\nlet a = 1;\n```\n\n```output\n1\n```'],
    ['with a change and no output', '```diff a.ts\n-let a = 1;\n+let a = 2;\n```'],
    ['in another language', '```js\nlet a = 1;\n```\n\n```output\n1\n```'],
    ['that is only an output', '```output\n1\n```'],
    [
      'in every language, in a lesson about one',
      '```ts\n1;\n```\n\n```java\n1;\n```\n\n```python\n1\n```\n\n```output\n1\n```',
    ],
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

  it('leave the code that only runs an example off the page', async () => {
    const parts = (await Promise.all(lessons.map(loadLessonParts))).flat();
    const projects = parts.filter(({ kind }) => kind === 'project' || kind === 'change');
    expect(projects.length).toBeGreaterThan(0);
    expect(projects.filter((part) => 'hidden' in part || 'project' in part)).toEqual([]);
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

  it('give each section a title of its own, in plain text', async () => {
    const texts = await Promise.all(lessons.map(loadLessonParts));
    for (const parts of texts) {
      const sections = parts.flatMap((part) => (part.kind === 'prose' ? part.sections : []));
      const titles = sections.map(({ title }) => title);
      expect(new Set(sections.map(({ id }) => id)).size).toBe(sections.length);
      expect(titles.filter((title) => /[`*_&<]/.test(title))).toEqual([]);
    }
  });

  it('name every column of their tables', async () => {
    const parts = await Promise.all(
      lessons.map(async (lesson) => [lesson.id, JSON.stringify(await loadLessonParts(lesson))]),
    );
    expect(parts.filter(([, html]) => html?.includes('<th></th>')).map(([id]) => id)).toEqual([]);
  });

  it('only link to lessons that exist', async () => {
    const texts = await Promise.all(lessons.map(loadLessonParts));
    const links = [...JSON.stringify(texts).matchAll(/\/lessons\/([a-z0-9-]+)/g)];
    const ids = lessons.map(({ id }) => id);
    expect(links.map(([, id]) => id).filter((id) => !id || !ids.includes(id))).toEqual([]);
  });

  it('never name a Level', async () => {
    const texts = await Promise.all(lessons.map(loadLessonParts));
    const text = JSON.stringify([lessons, texts]);
    expect(levels.filter(({ id, title }) => text.includes(title) || text.includes(id))).toEqual([]);
  });
});
