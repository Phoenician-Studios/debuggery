import { describe, expect, it } from 'vitest';
import { testMistakes } from './testMistakes.ts';

const names = ['counts the whole list when nothing repeats', "a song that isn't there, twice"];

describe('testMistakes', () => {
  it.each([
    ['Java', '✓ countsTheWholeListWhenNothingRepeats()\n✓ aSongThatIsntThereTwice()\n'],
    [
      'Python',
      '✓ test_counts_the_whole_list_when_nothing_repeats\n✓ test_a_song_that_isnt_there_twice\n',
    ],
  ])('finds nothing when every test passes under its name in %s', (_language, printed) => {
    expect(testMistakes(names, printed)).toEqual([]);
  });

  it('shows the output when a test fails', () => {
    const printed =
      '✓ countsTheWholeListWhenNothingRepeats()\n✗ aSongThatIsntThereTwice()\n    expected: <3> but was: <2>\n';
    expect(testMistakes(names, printed)).toEqual([`Its tests don't pass:\n${printed.trimEnd()}`]);
  });

  it('shows the output when no test ran', () => {
    expect(testMistakes(names, 'error: cannot find symbol')).toEqual([
      "Its tests don't pass:\nerror: cannot find symbol",
    ]);
  });

  it('names the tests that only one side has', () => {
    const printed = '✓ countsTheWholeListWhenNothingRepeats()\n✓ somethingElse()\n';
    expect(testMistakes(names, printed)).toEqual([
      "It has no test for “a song that isn't there, twice”",
      'Its test somethingElse() has no counterpart in TypeScript',
    ]);
  });
});
