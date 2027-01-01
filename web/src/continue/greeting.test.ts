import { expect, it } from 'vitest';
import { mira } from '../test/mira.ts';
import { greetingFor } from './greeting.ts';

const withName = { ...mira, chosenName: 'Mira' };

it.each([
  ['a player', mira, false, 'Welcome back, mira-dev.'],
  ['a player who chose a name', withName, false, 'Welcome back, Mira.'],
  ['a new player', withName, true, 'Welcome, Mira.'],
  ['nobody by name while signed out', null, false, 'Continue'],
  ['nobody by name while it’s unknown who is here', undefined, true, 'Continue'],
])('greets %s', (_, player, isNew, greeting) => {
  expect(greetingFor(player, isNew)).toBe(greeting);
});
