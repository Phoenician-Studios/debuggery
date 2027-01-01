import { expect, it } from 'vitest';
import type { Player } from '../account/session.ts';
import { firstLevelId } from '../catalog/levels.ts';
import { saveLastOpened } from '../player-progress/lastOpened.ts';
import { inMemoryStore } from '../storage/store.ts';
import { mira } from '../test/mira.ts';
import { visitorOf } from './visitor.ts';

function playedStore() {
  const store = inMemoryStore();
  saveLastOpened(store, { kind: 'level', id: firstLevelId });
  return store;
}

const readOnly: Player = { ...mira, standing: 'read-only' };
const blocked: Player = { ...mira, standing: 'blocked' };

it.each([
  ['new without an account', inMemoryStore(), null, 'new'],
  ['new with an account', inMemoryStore(), mira, 'new'],
  ['back without an account', playedStore(), null, 'returning'],
  ['back with an account', playedStore(), mira, 'returning'],
  ['back with an account that’s read-only', playedStore(), readOnly, 'returning'],
  ['blocked', playedStore(), blocked, 'blocked'],
  ['blocked before they started', inMemoryStore(), blocked, 'blocked'],
])('knows who is %s', (_, store, player, visitor) => {
  expect(visitorOf(store, player)).toBe(visitor);
});
