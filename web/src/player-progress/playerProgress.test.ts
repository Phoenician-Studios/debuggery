import { expect, it } from 'vitest';
import { saveSession } from '../blueprints/lab/savedSession.ts';
import { newSession, play } from '../blueprints/lab/session.ts';
import { saveSolvedBlueprint } from '../blueprints/solved.ts';
import { ticketSaleFormat } from '../blueprints/ticket-sale/sessionFormat.ts';
import {
  inMemoryStore,
  loadBestScores,
  persistBestScores,
  type ClearableStore,
} from '../bug-hunt/progress.ts';
import { emptyCaseFile, saveCaseFile } from '../incidents/caseFile.ts';
import { incidents } from '../incidents/catalog.ts';
import { loadIncident } from '../incidents/loadIncident.ts';
import { saveMarks } from '../interview-practice/selfMarks.ts';
import { noAnswers, saveAnswers } from '../interviews/answers.ts';
import { stepNumbers } from '../interviews/interview.ts';
import { markRead } from '../lessons/readLessons.ts';
import { saveDraft, saveSolved } from '../problems/notebook.ts';
import { reviews } from '../reviews/catalog.ts';
import { newDraft } from '../reviews/draft.ts';
import { loadReview } from '../reviews/loadReview.ts';
import { saveDraft as saveReviewDraft } from '../reviews/savedReviews.ts';
import { required } from '../test/required.ts';
import { readPlayerProgress, type ItemKind } from './playerProgress.ts';

const incident = await loadIncident(required(incidents[0], 'an incident').id);
const review = await loadReview(required(reviews[0], 'a review').id);

const score = (store: ClearableStore, id: string, points: number) =>
  persistBestScores(store, { ...loadBestScores(store), [id]: points });
const oneRun = play(newSession(ticketSaleFormat.firstDesign), {
  type: 'finish',
  run: {
    design: ticketSaleFormat.firstDesign,
    rush: 'first',
    guess: null,
    result: { targets: [], answeredWithin: 10 },
  },
});

interface Item {
  id: string;
  /** Left out where opening the page is all there is before finishing it. */
  start?: (store: ClearableStore) => void;
  finish: (store: ClearableStore) => void;
}

/** One of each kind, started and finished the way its own page saves it. */
const items: Readonly<Record<ItemKind, Item>> = {
  // Solved in practice, which scores nothing.
  level: { id: 'pagination-gap', finish: (store) => score(store, 'pagination-gap', 0) },
  incident: {
    id: incident.id,
    start: (store) => saveCaseFile(store, incident, { ...emptyCaseFile, notes: 'Since 9:40' }),
    finish: (store) => score(store, incident.id, 80),
  },
  review: {
    id: review.id,
    start: (store) => saveReviewDraft(store, review, { ...newDraft(true), decision: 'approve' }),
    finish: (store) => score(store, review.id, 60),
  },
  problem: {
    id: 'debounce',
    start: (store) => saveDraft(store, 'debounce', '// half done'),
    finish: (store) => saveSolved(store, 'debounce'),
  },
  lab: {
    id: ticketSaleFormat.id,
    start: (store) => saveSession(store, ticketSaleFormat, oneRun),
    finish: (store) => saveSolvedBlueprint(store, ticketSaleFormat.id),
  },
  interview: {
    id: 'news-feed',
    start: (store) => saveAnswers(store, 'news-feed', { ...noAnswers, texts: { 1: 'Posts' } }),
    finish: (store) =>
      saveAnswers(store, 'news-feed', { ...noAnswers, compared: [...stepNumbers] }),
  },
  lesson: { id: 'closures', finish: (store) => markRead(store, 'closures', true) },
  question: {
    id: 'lesson/closures',
    finish: (store) => saveMarks(store, { had: [], again: ['lesson/closures'] }),
  },
};
const kinds = Object.keys(items) as ItemKind[];

it.each(kinds)('knows a new %s from a started and a finished one', (kind) => {
  const { id, start, finish } = items[kind];
  const store = inMemoryStore();
  const state = () => readPlayerProgress(store).stateOf(kind, id);

  expect(state()).toBe('new');
  start?.(store);
  expect(state()).toBe(start ? 'started' : 'new');
  // What was started stays saved, and done wins.
  finish(store);
  expect(state()).toBe('done');
});

it('keeps the kinds apart, because an id only means something within its own', () => {
  const store = inMemoryStore();
  markRead(store, 'debounce', true);
  const { stateOf } = readPlayerProgress(store);
  expect(kinds.filter((kind) => stateOf(kind, 'debounce') !== 'new')).toEqual(['lesson']);
});
