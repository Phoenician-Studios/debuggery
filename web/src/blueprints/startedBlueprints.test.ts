import { expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { loadSolvedBlueprints, saveSolvedBlueprint } from './solved.ts';
import { forgetBlueprints, startedBlueprintIds } from './startedBlueprints.ts';
import { firstDesign } from './ticket-sale/design.ts';
import { loadSession, saveSession } from './ticket-sale/savedSession.ts';
import { newSession, play } from './ticket-sale/session.ts';

const afterARun = play(newSession, {
  type: 'finish',
  run: {
    design: firstDesign,
    night: 'opening',
    guess: null,
    result: { targets: [], answeredWithin: 10 },
  },
});

it('counts a Blueprint as started from its first Run, not from a change to the design', () => {
  const store = inMemoryStore();
  saveSession(store, play(newSession, { type: 'change', change: { servers: 3 } }));
  expect(startedBlueprintIds(store)).toEqual([]);
  saveSession(store, afterARun);
  expect(startedBlueprintIds(store)).toEqual(['ticket-sale']);
});

it('forgets the Runs along with what was solved', () => {
  const store = inMemoryStore();
  saveSession(store, afterARun);
  saveSolvedBlueprint(store, 'ticket-sale');
  forgetBlueprints(store);
  expect(loadSession(store)).toEqual(newSession);
  expect(loadSolvedBlueprints(store)).toEqual([]);
});
