import { z } from 'zod/mini';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { hashString } from '../random.ts';
import { hasStarted, type Draft } from './draft.ts';
import { commentKindSchema, type ReviewRecording } from './recording.ts';

const storageKey = 'debuggery.reviews.drafts';

const savedSchema = z.object({
  /** Tells whether the diff is still the one the comments are about. */
  fingerprint: z.number(),
  comments: z.array(
    z.object({
      line: z.object({ file: z.string(), line: z.number() }),
      kind: commentKindSchema,
      note: z.string(),
    }),
  ),
  decision: z.nullable(z.enum(['approve', 'request-changes'])),
  isScored: z.boolean(),
});

type Review = Pick<ReviewRecording, 'id' | 'files'>;

/** What the player wrote so far, or null if the pull request has changed since. */
export function loadDraft(store: KeyValueStore, review: Review): Draft | null {
  const saved = savedSchema.safeParse(loadAll(store)[review.id]);
  if (!saved.success || saved.data.fingerprint !== fingerprintOf(review)) return null;
  const { comments, decision, isScored } = saved.data;
  return { comments, decision, isScored };
}

/** If storage is full or blocked, the review only lasts for this visit. */
export function saveDraft(store: KeyValueStore, review: Review, draft: Draft): void {
  const saved = { fingerprint: fingerprintOf(review), ...draft };
  saveAll(store, { ...loadAll(store), [review.id]: saved });
}

export function forgetReviews(store: KeyValueStore): void {
  saveAll(store, {});
}

/** The reviews with something in them, sent or not. */
export function startedReviewIds(store: KeyValueStore): string[] {
  return Object.entries(loadAll(store)).flatMap(([id, value]) => {
    const saved = savedSchema.safeParse(value);
    return saved.success && hasStarted(saved.data) ? [id] : [];
  });
}

function fingerprintOf({ files }: Review): number {
  return hashString(JSON.stringify(files.map(({ path, lines }) => [path, lines])));
}

function loadAll(store: KeyValueStore): Record<string, unknown> {
  try {
    const parsed = z
      .record(z.string(), z.unknown())
      .safeParse(JSON.parse(store.getItem(storageKey) ?? '{}'));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

function saveAll(store: KeyValueStore, all: Record<string, unknown>): void {
  try {
    store.setItem(storageKey, JSON.stringify(all));
  } catch {
    // What's on the page is still right.
  }
}
