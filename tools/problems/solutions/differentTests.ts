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
    'fewest-stops': {
      java: {
        'gives null when the stations are not connected':
          'gives an empty list when the stations are not connected',
      },
      python: {
        'gives null when the stations are not connected':
          'gives None when the stations are not connected',
      },
    },
    'fewest-vouchers': {
      java: {
        "returns undefined when it can't be paid exactly":
          "returns an empty Optional when it can't be paid exactly",
      },
      python: {
        "returns undefined when it can't be paid exactly":
          "returns None when it can't be paid exactly",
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
    // Maps in Java and dictionaries in Python have no prototype.
    'merge-settings': {
      java: { "an uploaded file can't sneak in settings through __proto__": null },
      python: { "an uploaded file can't sneak in settings through __proto__": null },
    },
    'next-departure': {
      java: {
        'returns undefined when no departure is left':
          'returns an empty Optional when no departure is left',
      },
      python: {
        'returns undefined when no departure is left': 'returns None when no departure is left',
      },
    },
    'plan-the-work': {
      python: {
        'throws if two tasks wait for each other':
          'raises an exception if two tasks wait for each other',
      },
    },
  };
