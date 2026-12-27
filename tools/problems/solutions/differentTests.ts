import type { OtherLanguage } from '../../../web/src/problems/otherSolution.ts';
import type { OtherNames } from './testMistakes.ts';

/**
 * The tests of a Problem whose name in TypeScript doesn't fit Java or Python, with the name they
 * have there. It's `null` for a test that nobody could write in that language, usually because the
 * compiler already refuses the mistake.
 */
export const differentTests: Readonly<Record<string, Partial<Record<OtherLanguage, OtherNames>>>> =
  {
    'connect-once': {
      java: {
        'setup that returns undefined still runs only once':
          'setup that returns null still runs only once',
      },
      python: {
        'setup that returns undefined still runs only once':
          'setup that returns None still runs only once',
      },
    },
    'mailing-batches': {
      java: {
        'a size of zero or less throws a RangeError': 'a size of zero or less throws an exception',
        // An `int` can't hold 2.5.
        "a size that isn't a whole number throws a RangeError": null,
      },
      python: {
        'a size of zero or less throws a RangeError': 'a size of zero or less raises an exception',
        "a size that isn't a whole number throws a RangeError":
          "a size that isn't a whole number raises an exception",
      },
    },
  };
