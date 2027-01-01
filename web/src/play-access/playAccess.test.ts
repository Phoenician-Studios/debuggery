import { describe, expect, it } from 'vitest';
import { mira } from '../test/mira.ts';
import { playAccess } from './playAccess.ts';

const signedOut = { signInWith: ['github' as const], needsAccount: true, player: null };
const as = (standing: 'active' | 'read-only' | 'blocked') => ({
  ...signedOut,
  player: { ...mira, standing },
});

describe('playAccess', () => {
  it.each([
    ['lets a signed-in player play', as('active'), false, 'open'],
    ['lets a read-only account play', as('read-only'), false, 'open'],
    ['asks everybody else to sign in', signedOut, false, 'sign-in'],
    [
      'lets everybody play while the switch is off',
      { ...signedOut, needsAccount: false },
      false,
      'open',
    ],
    ['lets everybody play while the API doesn’t answer', null, false, 'open'],
    ['doesn’t take the work away from under somebody', signedOut, true, 'open'],
    ['turns a blocked account away at once', as('blocked'), true, 'blocked'],
  ])('%s', (_, session, wasOpenHere, access) => {
    expect(playAccess(session, wasOpenHere)).toBe(access);
  });
});
