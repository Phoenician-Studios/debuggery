import { expect, it } from 'vitest';
import { paragraphsOf } from './paragraphs.ts';

it('puts two sentences in each paragraph, and an odd one with the last two', () => {
  expect(paragraphsOf('One. Two! Three? Four.')).toEqual(['One. Two!', 'Three? Four.']);
  expect(paragraphsOf('One. Two. Three. Four. Five.')).toEqual(['One. Two.', 'Three. Four. Five.']);
});

it('leaves a short text whole', () => {
  expect(paragraphsOf('One. Two. Three.')).toEqual(['One. Two. Three.']);
  expect(paragraphsOf('No full stop')).toEqual(['No full stop']);
  expect(paragraphsOf('')).toEqual(['']);
});

it('doesn’t break inside code or a number', () => {
  const text = 'list.map(fn) costs 1.5 ms. It adds up.';
  expect(paragraphsOf(text)).toEqual([text]);
});

it('keeps the paragraphs of a text that has blank lines, however long they are', () => {
  expect(paragraphsOf('One. Two. Three. Four.\n\nFive.\n \nSix. Seven.\n')).toEqual([
    'One. Two. Three. Four.',
    'Five.',
    'Six. Seven.',
  ]);
});
