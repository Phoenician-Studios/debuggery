import { describe, expect, it } from 'vitest';
import { describeCrash } from './describeCrash.ts';

const here = {
  origin: 'https://debuggery.io',
  address: '/#/problems/chunk?tab=notes',
  version: '508654d0a1b2',
};
const ours = 'https://debuggery.io/assets/index-iMhuVw8i.js:12:3456';

const errorWith = (stack: string, message = 'x is not a function', options?: ErrorOptions) =>
  Object.assign(new TypeError(message, options), { stack });
const chromeStack = (...calls: string[]) =>
  ['TypeError: x is not a function', ...calls.map((call) => `    at ${call}`)].join('\n');

describe('describeCrash', () => {
  it.each([
    ['Chrome', chromeStack('Array.map (<anonymous>)', `ie (${ours})`, `${ours}9`)],
    ['Firefox and Safari', `ie@${ours}\nmap@[native code]\noe@${ours}9`],
  ])('finds the place in a stack from %s', (_browser, stack) => {
    expect(describeCrash(errorWith(stack), here)).toEqual({
      name: 'TypeError',
      message: 'x is not a function',
      place: 'index-iMhuVw8i.js:12:3456',
      page: '/problems/chunk',
      version: '508654d0a1b2',
    });
  });

  it('looks at what caused the error', () => {
    const cause = errorWith(chromeStack(`ie (${ours})`), 'the real reason');
    const wrapper = errorWith(chromeStack(`oe (${ours}9)`), 'The page did not load', { cause });
    expect(describeCrash(wrapper, here)?.message).toBe('the real reason');
  });

  it('gives up on errors that point at each other', () => {
    const error = errorWith(chromeStack(`ie (${ours})`));
    error.cause = error;
    expect(describeCrash(error, here)?.name).toBe('TypeError');
  });

  it('calls an error with an odd name an Error', () => {
    const error = Object.assign(errorWith(chromeStack(`ie (${ours})`)), { name: '$ZodError' });
    expect(describeCrash(error, here)?.name).toBe('Error');
  });

  it('leaves out what the visitor wrote', () => {
    const message = 'Unexpected token \'d\', "dear diary" is not valid JSON';
    const crash = describeCrash(errorWith(chromeStack(`ie (${ours})`), message), here);
    expect(crash?.message).toBe('Unexpected token … is not valid JSON');
  });

  it('isn’t fooled by an address in the message', () => {
    const message = `no such file ${ours}`;
    const stack = `TypeError: ${message}\n    at run (chrome-extension://abc/content.js:1:2)`;
    expect(describeCrash(errorWith(stack, message), here)).toBeNull();
  });

  it.each([
    ['nothing', null],
    ['something that isn’t an error', 'oh no'],
    ['an error without a stack', errorWith('')],
    ['an extension', errorWith(chromeStack('run (chrome-extension://abc/content.js:1:2)', ours))],
    ['the inline script', errorWith(chromeStack('https://debuggery.io/:20:5'))],
    [
      'the player’s own code',
      errorWith(chromeStack('chunk (https://debuggery.io/assets/worker-Ab1.js:1:2)')),
    ],
    [
      'a script that didn’t arrive',
      errorWith(
        'TypeError: Failed to fetch dynamically imported module: https://debuggery.io/assets/a.js',
        'Failed to fetch dynamically imported module: https://debuggery.io/assets/a.js',
      ),
    ],
    [
      'a stylesheet that didn’t arrive',
      errorWith(chromeStack(ours), 'Unable to preload CSS for /assets/a.css'),
    ],
  ])('doesn’t count %s', (_what, thrown) => {
    expect(describeCrash(thrown, here)).toBeNull();
  });
});
