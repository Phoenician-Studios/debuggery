import { describe, expect, it } from 'vitest';
import { cleanCrashMessage, crashSchema, maxCrashMessageLength } from './crashes.ts';

describe('cleanCrashMessage', () => {
  it.each([
    [
      "Cannot read properties of undefined (reading 'title')",
      'Cannot read properties of undefined (reading …)',
    ],
    [
      'can\'t access property "title", level is undefined',
      "can't access property …, level is undefined",
    ],
    [
      'Unexpected token \'h\', "he said "hi" to me" is not valid JSON',
      'Unexpected token … is not valid JSON',
    ],
    ['"a note\nwith two lines" is not valid JSON', '… is not valid JSON'],
    ['Unexpected string "that never ends', 'Unexpected string …'],
    [
      'Invalid regular expression: /my secret(/: Unterminated group',
      'Invalid regular expression: …: Unterminated group',
    ],
    ['Failed to load https://example.com/?token=abc now', 'Failed to load … now'],
    ['No player called mira@example.com', 'No player called …'],
    ['Line 12 of 340 is missing', 'Line # of # is missing'],
    ['', ''],
  ])('cleans %j', (message, cleaned) => {
    expect(cleanCrashMessage(message)).toBe(cleaned);
    // The API cleans again what the browser already did.
    expect(cleanCrashMessage(cleaned)).toBe(cleaned);
  });

  it('cuts a long message', () => {
    expect(cleanCrashMessage('a'.repeat(500))).toHaveLength(maxCrashMessageLength);
  });
});

describe('crashSchema', () => {
  const crash = {
    name: 'TypeError',
    message: 'x is not a function',
    place: 'index-iMhuVw8i.js:12:3456',
    page: '/learn',
    version: '508654d0a1b2',
  };

  it('takes a crash on a page, on the home page and in a local build', () => {
    for (const change of [{}, { page: null }, { version: 'local' }]) {
      expect(crashSchema.safeParse({ ...crash, ...change }).success).toBe(true);
    }
  });

  it.each([
    { name: 'my name is' },
    { message: 'a'.repeat(maxCrashMessageLength + 1) },
    { place: 'https://example.com/a.js:1:2' },
    { place: 'index.js' },
    { page: '/learn?search=me' },
    { version: 'main' },
  ])('turns down %o', (change) => {
    expect(crashSchema.safeParse({ ...crash, ...change }).success).toBe(false);
  });
});
