import { expect, it } from 'vitest';
import type { Session } from '../account/session.ts';
import { mira } from '../test/mira.ts';
import { greetingFor } from './greeting.ts';

const signedOut: Session = { signInWith: ['github'], player: null };
const signedIn: Session = { ...signedOut, player: mira };
const withName: Session = { ...signedOut, player: { ...mira, chosenName: 'Mira' } };

it.each<[who: string, session: Session | null, isNew: boolean, greeting: string]>([
  ['a player', signedIn, false, 'Welcome back, mira-dev.'],
  ['a player who chose a name', withName, false, 'Welcome back, Mira.'],
  ['a new player', withName, true, 'Welcome, Mira.'],
  ['somebody signed out', signedOut, false, 'Pick up where you left off.'],
  ['somebody new and signed out', signedOut, true, 'Nothing to continue yet.'],
  ['somebody while the API is down', null, false, 'Pick up where you left off.'],
  ['somebody new while the API is down', null, true, 'Nothing to continue yet.'],
])('greets %s', (_, session, isNew, greeting) => {
  expect(greetingFor(session, isNew)).toBe(greeting);
});
