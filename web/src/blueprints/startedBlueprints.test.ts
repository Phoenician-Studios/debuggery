import { expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { blueprints } from './catalog.ts';
import { loadSession, saveSession } from './lab/savedSession.ts';
import { newSession, play } from './lab/session.ts';
import { loadSolvedBlueprints, saveSolvedBlueprint } from './solved.ts';
import { forgetBlueprints, startedBlueprintIds } from './startedBlueprints.ts';
import { orderConfirmationsFormat } from './order-confirmations/sessionFormat.ts';
import { shortLinksFormat } from './short-links/sessionFormat.ts';
import { ticketSaleFormat as format } from './ticket-sale/sessionFormat.ts';

const { firstDesign } = format;
const fresh = newSession(firstDesign);

const afterARun = play(fresh, {
  type: 'finish',
  run: {
    design: firstDesign,
    rush: 'first',
    guess: null,
    result: { targets: [], answeredWithin: 10 },
  },
});

it('counts a Blueprint as started from its first Run, not from a change to the design', () => {
  const store = inMemoryStore();
  saveSession(store, format, play(fresh, { type: 'change', change: { servers: 3 } }));
  expect(startedBlueprintIds(store)).toEqual([]);
  saveSession(store, format, afterARun);
  expect(startedBlueprintIds(store)).toEqual(['ticket-sale']);
});

it('forgets the Runs along with what was solved', () => {
  const store = inMemoryStore();
  saveSession(store, format, afterARun);
  saveSolvedBlueprint(store, 'ticket-sale');
  forgetBlueprints(store);
  expect(loadSession(store, format)).toEqual(fresh);
  expect(loadSolvedBlueprints(store)).toEqual([]);
});

it('knows every Blueprint in the catalog', () => {
  const store = inMemoryStore();
  saveSession(store, format, afterARun);
  saveSession(
    store,
    shortLinksFormat,
    play(newSession(shortLinksFormat.firstDesign), {
      type: 'finish',
      run: {
        design: shortLinksFormat.firstDesign,
        rush: 'first',
        guess: null,
        result: { targets: [], answeredWithin: 1 },
      },
    }),
  );
  saveSession(
    store,
    orderConfirmationsFormat,
    play(newSession(orderConfirmationsFormat.firstDesign), {
      type: 'finish',
      run: {
        design: orderConfirmationsFormat.firstDesign,
        rush: 'first',
        guess: null,
        result: { targets: [], answeredWithin: 1 },
      },
    }),
  );
  expect(startedBlueprintIds(store)).toEqual(blueprints.map(({ id }) => id));
  forgetBlueprints(store);
  expect(startedBlueprintIds(store)).toEqual([]);
});
