import { describe, expect, it } from 'vitest';
import { changeFile } from './changeFile.ts';

const files = [
  { name: 'Guests.tsx', code: '<ul>\n  <li key={index}>\n    $1\n  </li>\n</ul>' },
  { name: 'api.ts', code: 'let a = 1;' },
];

describe('changeFile', () => {
  it('replaces the removed lines with the added ones, and leaves the other files alone', () => {
    const lines = ['   <li key={index}>', '-    $1', '+    $&', '+    two'];
    expect(changeFile(files, { path: 'Guests.tsx', lines })).toEqual([
      { name: 'Guests.tsx', code: '<ul>\n  <li key={index}>\n    $&\n    two\n  </li>\n</ul>' },
      files[1],
    ]);
  });

  it('changes several places, with `@@` for the lines between them', () => {
    const lines = ['-<ul>', '+<ol>', '@@', '-</ul>', '+</ol>'];
    const [guests] = changeFile(files, { path: 'Guests.tsx', lines });
    expect(guests?.code).toBe('<ol>\n  <li key={index}>\n    $1\n  </li>\n</ol>');
  });

  it.each([
    ['a line that is not there', 'Guests.tsx', ['-<ol>', '+<ul>']],
    ['a line that is there twice', 'Guests.tsx', ['-ul>', '+ol>']],
    ['a file that is not there', 'Guest.tsx', ['-<ul>', '+<ol>']],
    ['only new lines', 'Guests.tsx', ['+<ol>']],
    ['nothing', 'Guests.tsx', [' <ul>']],
    ['nothing in one place', 'Guests.tsx', ['-<ul>', '+<ol>', '@@', ' </ul>']],
  ])('refuses %s', (_name, path, lines) => {
    expect(() => changeFile(files, { path, lines })).toThrow(/doesn't fit one place/);
  });
});
