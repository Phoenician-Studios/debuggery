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

  describe('with a test that has another name in this language', () => {
    const different = { "a song that isn't there, twice": 'a song that is None, twice' };

    it('expects that name', () => {
      const printed =
        '✓ test_counts_the_whole_list_when_nothing_repeats\n✓ test_a_song_that_is_none_twice\n';
      expect(testMistakes(names, printed, different)).toEqual([]);
    });

    it('refuses the name from TypeScript', () => {
      const printed =
        '✓ test_counts_the_whole_list_when_nothing_repeats\n✓ test_a_song_that_isnt_there_twice\n';
      expect(testMistakes(names, printed, different)).toEqual([
        'It has no test for “a song that is None, twice”',
        'Its test test_a_song_that_isnt_there_twice has no counterpart in TypeScript',
      ]);
    });
  });

  describe('with a test that the language can’t have', () => {
    const different = { "a song that isn't there, twice": null };

    it('accepts that it’s missing', () => {
      const printed = '✓ countsTheWholeListWhenNothingRepeats()\n';
      expect(testMistakes(names, printed, different)).toEqual([]);
    });

    it('refuses the test when it’s there after all', () => {
      const printed = '✓ countsTheWholeListWhenNothingRepeats()\n✓ aSongThatIsntThereTwice()\n';
      expect(testMistakes(names, printed, different)).toEqual([
        'Its test aSongThatIsntThereTwice() has no counterpart in TypeScript',
      ]);
    });
  });

  it('refuses a difference for a test that the Problem doesn’t have', () => {
    const printed = '✓ countsTheWholeListWhenNothingRepeats()\n✓ aSongThatIsntThereTwice()\n';
    expect(testMistakes(names, printed, { 'another song': null })).toEqual([
      'differentTests.ts has “another song”, which isn’t one of its tests',
    ]);
  });
});
