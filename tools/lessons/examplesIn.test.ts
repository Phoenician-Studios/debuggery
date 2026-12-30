import { describe, expect, it } from 'vitest';
import type { LanguageId } from '../../web/src/languages/languages.ts';
import { examplesIn, examplesInLanguage } from './examplesIn.ts';

const react = { codeBlock: 'tsx', language: 'typescript' } as const;

describe('examplesIn', () => {
  it('names the examples after the lesson and leaves its text out', () => {
    const markdown = 'Text\n\n```tsx\n1;\n```\n\n```output\n1\n```\n\nMore text';
    expect(examplesIn(markdown, 'keys', react)).toEqual([
      { name: 'keys-1', code: '1;', output: '1' },
    ]);
  });

  it('has all the files of a project, before and after a change', () => {
    const markdown = [
      '```tsx Page.tsx\na;\n```',
      '```tsx hidden api.ts\napi;\n```',
      '```tsx hidden\nopen();\n```',
      '```output\nA\n```',
      '```diff Page.tsx\n-a;\n+b;\n```',
      '```output\nB\n```',
    ].join('\n\n');
    const files = (code: string) => [
      { name: 'Page.tsx', code },
      { name: 'api.ts', code: 'api;' },
      { name: 'hidden.tsx', code: 'open();' },
    ];
    expect(examplesIn(markdown, 'keys', react)).toEqual([
      { name: 'keys-1', files: files('a;'), output: 'A', isCorrected: true },
      { name: 'keys-2', files: files('b;'), output: 'B', isCorrected: false },
    ]);
  });

  it('adds the files that an example imports from those before it', () => {
    const markdown = [
      "```tsx Page.tsx\nimport { get } from './api';\nimport { useState } from 'react';\n```",
      '```tsx hidden api.ts\nget();\n```',
      '```output\nA\n```',
      "```tsx Site.tsx\nimport { Page } from './Page';\n```",
      '```tsx hidden\nopen();\n```',
      '```output\nB\n```',
    ].join('\n\n');
    const [, site] = examplesIn(markdown, 'keys', react);
    const names = site && 'files' in site ? site.files.map(({ name }) => name) : [];
    expect(names).toEqual(['Site.tsx', 'hidden.tsx', 'Page.tsx', 'api.ts']);
  });
});

describe('examplesInLanguage', () => {
  it('has one version of each example, all with the same name and output', () => {
    const example = (ts: string, java: string, python: string, output: string) =>
      [
        `\`\`\`ts\n${ts}\n\`\`\``,
        `\`\`\`java\n${java}\n\`\`\``,
        `\`\`\`python\n${python}\n\`\`\``,
        `\`\`\`output\n${output}\n\`\`\``,
      ].join('\n\n');
    const markdown = ['Text', example('a;', 'b;', 'c', '1'), example('d;', 'e;', 'f', '2')];
    const inEvery = { codeBlock: 'ts', language: 'typescript', inEveryLanguage: true } as const;
    const examples = (language: LanguageId) =>
      examplesInLanguage(markdown.join('\n\n'), 'coupling', inEvery, language);

    expect(examples('java')).toEqual([
      { name: 'coupling-1', code: 'b;', output: '1' },
      { name: 'coupling-2', code: 'e;', output: '2' },
    ]);
    expect(examples('python').map(({ code }) => code)).toEqual(['c', 'f']);
  });

  it('takes the output of its own language, when each version has one', () => {
    const markdown = [
      '```ts\na;\n```',
      '```output\n1\n```',
      '```java\nb;\n```',
      '```output\n2\n```',
      '```python\nc\n```',
      '```output\n3\n```',
    ].join('\n\n');
    const inEvery = { codeBlock: 'ts', language: 'typescript', inEveryLanguage: true } as const;
    expect(examplesInLanguage(markdown, 'orm', inEvery, 'java')).toEqual([
      { name: 'orm-1', code: 'b;', output: '2' },
    ]);
  });

  describe('in a lesson about SQL', () => {
    const sql = { codeBlock: 'sql', language: 'sql', inEveryLanguage: true } as const;
    const query = (code: string) => `\`\`\`sql\n${code}\n\`\`\`\n\n\`\`\`output\nINSERT 1\n\`\`\``;
    const versions = [
      '```ts\na;\n```',
      '```java\nb;\n```',
      '```python\nc\n```',
      '```output\n1\n```',
    ].join('\n\n');

    it('gives each version the tables of the last SQL before it', () => {
      const markdown = [
        query('one;'),
        versions,
        query('two;'),
        query('three;'),
        versions,
        versions,
      ];
      const examples = examplesInLanguage(markdown.join('\n\n'), 'db-code', sql, 'python');
      expect(examples).toEqual([
        { name: 'db-code-1', code: 'c', output: '1', tables: 'one;' },
        { name: 'db-code-2', code: 'c', output: '1', tables: 'three;' },
        { name: 'db-code-3', code: 'c', output: '1', tables: 'three;' },
      ]);
    });

    it('refuses a version without any SQL before it', () => {
      expect(() => examplesInLanguage(versions, 'db-code', sql, 'python')).toThrow(
        'db-code-1 needs an example in SQL before it, to fill its database',
      );
    });
  });

  it('is empty for a lesson about one language', () => {
    const markdown = '```tsx\n1;\n```\n\n```output\n1\n```';
    expect(examplesInLanguage(markdown, 'keys', react, 'java')).toEqual([]);
  });
});
