import { expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { forgetReviews, loadDraft, saveDraft, startedReviewIds } from './savedReviews.ts';

const review = { id: 'lamp', files: [{ path: 'a.ts', lines: ['+one'] }] };
const draft = {
  comments: [{ line: { file: 'a.ts', line: 1 }, kind: 'taste' as const, note: 'Hm' }],
  decision: null,
  isScored: true,
};

it('gives back the review as it was left', () => {
  const store = inMemoryStore();
  expect(loadDraft(store, review)).toBeNull();
  saveDraft(store, review, draft);
  expect(loadDraft(store, review)).toEqual(draft);
  expect(startedReviewIds(store)).toEqual(['lamp']);
  forgetReviews(store);
  expect(startedReviewIds(store)).toEqual([]);
});

it('starts over when the pull request has changed or the saved text is broken', () => {
  const store = inMemoryStore();
  saveDraft(store, review, draft);
  const changed = { ...review, files: [{ path: 'a.ts', lines: ['+two'] }] };
  expect(loadDraft(store, changed)).toBeNull();

  store.setItem('debuggery.reviews.drafts', '{');
  expect(loadDraft(store, review)).toBeNull();
});
