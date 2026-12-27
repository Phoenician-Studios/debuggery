import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { answersOn } from './answers.ts';
import { problemAnswers } from './problemAnswers.ts';

const folderOf = (id: string) => fileURLToPath(new URL(`../../problems/${id}`, import.meta.url));
const givenAwayIn = (html: string, id = 'no-repeats') =>
  answersOn(html, { ...problemAnswers(folderOf(id)), neededWords: [] });

it.each([
  ['TypeScript', 'longest = Math.max(longest, inWindow.size);'],
  ['Java', 'while (!inWindow.add(song)) {'],
  ['Python', 'in_window.remove(songs[start])'],
])('finds a line of the solution in %s', (_, line) => {
  expect(givenAwayIn(`<pre>${line}</pre>`)).toContain(line);
});

it('finds a note about the solution in another language', () => {
  const note = 'So one call checks for a repeat and adds the song.';
  expect(givenAwayIn(`<p>${note}</p>`)).toEqual([note]);
});

it('reads a Problem that only has a solution in TypeScript', () => {
  expect(givenAwayIn('<p>Nothing to see</p>', 'search-as-you-type')).toEqual([]);
});
