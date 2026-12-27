import { describe, expect, it } from 'vitest';
import { readQueryTests } from './queryTests.ts';

const twoTests = `
-- test: counts the books of each author
insert into author values (1, 'Mara');
insert into book values (1, 1), (2, 1);
-- expect:
--  author | books
-- --------+-------
--  Mara   | 2

-- test: has no rows without authors
-- expect:
--  author | books
-- --------+-------
`;

describe('reading the tests of a query', () => {
  it('finds the name, the rows to insert and the result to expect', () => {
    const [first] = readQueryTests(twoTests);
    expect(first).toEqual({
      name: 'counts the books of each author',
      setup: "insert into author values (1, 'Mara');\ninsert into book values (1, 1), (2, 1);",
      expected: ' author | books\n--------+-------\n Mara   | 2',
    });
  });

  it('allows a test without rows to insert and without rows to expect', () => {
    const [, second] = readQueryTests(twoTests);
    expect(second).toEqual({
      name: 'has no rows without authors',
      setup: '',
      expected: ' author | books\n--------+-------',
    });
  });

  it('refuses a test that expects nothing, which every query would pass', () => {
    expect(() => readQueryTests('-- test: forgets the result\nselect 1;')).toThrow(
      '“forgets the result” has no “-- expect:”',
    );
  });
});
