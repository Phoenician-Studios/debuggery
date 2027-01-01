import type { Player } from '../account/session.ts';

/** A made-up player who signed in with GitHub and hasn't chosen a name or an avatar. */
export const mira: Player = {
  id: 42,
  username: 'mira-dev',
  chosenName: null,
  avatar: 'planet',
  provider: 'github',
  signedUpAt: '2026-12-01T12:00:00.000Z',
  standing: 'active',
};
