import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { answersOn } from './answers.ts';
import { problemAnswers } from './problemAnswers.ts';

const folderOf = (id: string) => fileURLToPath(new URL(`../../problems/${id}`, import.meta.url));
const givenAwayIn = (html: string, folder = folderOf('no-repeats')) =>
  answersOn(html, { ...problemAnswers(folder), neededWords: [] });

it.each([
  ['TypeScript', 'longest = Math.max(longest, inWindow.size);'],
  ['Java', 'while (!inWindow.add(song)) {'],
  ['Python', 'in_window.remove(songs[start])'],
])('finds a line of the solution in %s', (_, line) => {
  expect(givenAwayIn(`<pre>${line}</pre>`)).toContain(line);
});

it('finds a note about the solution in one language', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'debuggery-problem-'));
  try {
    cpSync(folderOf('no-repeats'), folder, { recursive: true });
    for (const language of ['typescript', 'java', 'python']) {
      const note = `Only true in ${language}.`;
      writeFileSync(path.join(folder, `languages/${language}.md`), note);
      expect(givenAwayIn(`<p>${note}</p>`, folder)).toEqual([note]);
    }
  } finally {
    rmSync(folder, { recursive: true });
  }
});

it('reads a Problem that only has a solution in TypeScript', () => {
  expect(givenAwayIn('<p>Nothing to see</p>', folderOf('search-as-you-type'))).toEqual([]);
});
