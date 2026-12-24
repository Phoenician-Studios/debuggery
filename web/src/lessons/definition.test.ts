import { marked } from 'marked';
import { expect, it } from 'vitest';
import { opensWithDefinition } from './definition.ts';

const opens = (markdown: string) => opensWithDefinition(marked.parse(markdown, { async: false }));

it.each([
  ['a term with an article before it', '> A **stack** is a collection.'],
  ['a term at the very start', '> **State** is data.'],
  ['a term that is code', '> **`this`** is a value.'],
])('accepts %s', (_name, markdown) => {
  expect(opens(markdown)).toBe(true);
});

it.each([
  ['a story before the definition', 'Once there was a queue.\n\n> A **queue** is a collection.'],
  ['a definition that is ordinary text', 'A **stack** is a collection.'],
  ['a quote without a term', '> Things pile up.'],
  ['an empty page', ''],
])('refuses %s', (_name, markdown) => {
  expect(opens(markdown)).toBe(false);
});
