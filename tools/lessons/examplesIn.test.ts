import { describe, expect, it } from 'vitest';
import { examplesIn } from './examplesIn.ts';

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
