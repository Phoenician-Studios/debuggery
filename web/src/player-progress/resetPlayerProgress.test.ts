import { expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { saveIsScored } from '../bug-hunt/scoredChoice.ts';
import { saveLanguage } from '../languages/savedLanguage.ts';
import { persistTravelLog } from '../galaxy/travelLog.ts';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { saveChosenSubjects } from '../interview-practice/selfMarks.ts';
import { saveChosenDepth } from '../learn/chosenDepth.ts';
import { saveLastView } from '../level-list/lastView.ts';
import { saveDeclined } from '../next-step/invitation.ts';
import { countSolve } from '../play-counts/countPlay.ts';
import { saveSyncRecord } from '../progress-sync/syncRecord.ts';
import { countedPlays } from '../test/countedPlays.ts';
import { oneOfEach } from '../test/oneOfEach.ts';
import { saveBriefWidth } from '../workspace/briefWidth.ts';
import { saveLastOpened } from './lastOpened.ts';
import { readPlayerProgress } from './playerProgress.ts';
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
  persistTravelLog(store, { unlockedIds: ['java'] });
  // Left behind by a Problem that isn't on the site anymore, and by a feature that isn't either.
  store.setItem('debuggery.problems.draft.long-gone', 'code');
  store.setItem('debuggery.long-gone', 'anything');

  resetPlayerProgress(store);
  expect(everythingIn(store)).toEqual(kept);
  expect(readPlayerProgress(store).hasSomethingToReset).toBe(false);
});

const everythingIn = (store: ReturnType<typeof inMemoryStore>) =>
  Object.fromEntries(store.keys().map((key) => [key, store.getItem(key)]));
