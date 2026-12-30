import { expect, it } from 'vitest';
import { inMemoryStore } from '../storage/store.ts';
import { saveIsScored } from '../scored-rounds/scoredChoice.ts';
import { saveLanguage } from '../languages/savedLanguage.ts';
import { persistTravelLog } from '../progress-sync/travelLog.ts';
import { saveCurrentPath } from '../paths/currentPath.ts';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { saveChosenSubjects } from '../explain-it/selfMarks.ts';
import { saveChosenDepth } from '../learn/chosenDepth.ts';
import { saveLastView } from '../view-switch/lastView.ts';
import { saveDeclined } from '../account/invitation.ts';
import { countSolve } from '../play-counts/countPlay.ts';
import { saveSyncRecord } from '../progress-sync/syncRecord.ts';
import { countedPlays } from '../test/countedPlays.ts';
import { oneOfEach } from '../test/oneOfEach.ts';
import { saveBriefWidth } from '../workspace/briefWidth.ts';
import { saveLastOpened } from '../player-progress/lastOpened.ts';
import { hasSomethingToReset } from './hasSomethingToReset.ts';
import { resetPlayerProgress } from './resetPlayerProgress.ts';

it('deletes everything but settings and bookkeeping', () => {
  countedPlays();
  const store = inMemoryStore();
  saveIsScored(store, true);
  saveLastView(store, 'list');
  saveLanguage(store, 'java');
  saveChosenDepth(store, 'basics');
  saveChosenSubjects(store, ['java']);
  saveBriefWidth(store, 24);
  saveDeclined(store);
  countSolve(store, 'pagination-gap');
  saveSyncRecord(store, {
    playerId: 42,
    signedUpAt: '2026-12-01',
    lastResetId: 'first',
    isSignedIn: true,
    pendingResetId: 'second',
  });
  store.setItem('someone-elses', 'kept');
  const kept = everythingIn(store);

  for (const { start, finish } of Object.values(oneOfEach)) {
    start?.(store);
    finish(store);
  }
  saveChoice(store, firstChoice);
  saveLastOpened(store, { kind: 'level', id: 'pagination-gap' });
  saveCurrentPath(store, 'on-call');
  persistTravelLog(store, { unlockedIds: ['java'] });
  // Left behind by a Problem that isn't on the site anymore, and by a feature that isn't either.
  store.setItem('debuggery.problems.draft.long-gone', 'code');
  store.setItem('debuggery.long-gone', 'anything');

  resetPlayerProgress(store);
  expect(everythingIn(store)).toEqual(kept);
  expect(hasSomethingToReset(store)).toBe(false);
});

const everythingIn = (store: ReturnType<typeof inMemoryStore>) =>
  Object.fromEntries(store.keys().map((key) => [key, store.getItem(key)]));
