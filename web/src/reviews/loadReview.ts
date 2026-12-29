import { reviewRecordingSchema, type ReviewRecording } from '../catalog/reviewRecording.ts';

const recordingFiles = import.meta.glob<unknown>('./recordings/*.json', { import: 'default' });
const loaded = new Map<string, ReviewRecording>();

/** Downloads one review's Recording, which is a file of its own. */
export async function loadReview(reviewId: string): Promise<ReviewRecording> {
  const load = recordingFiles[`./recordings/${reviewId}.json`];
  if (!load) throw new Error(`No Recording for ${reviewId}`);
  const review = loaded.get(reviewId) ?? reviewRecordingSchema.parse(await load());
  loaded.set(reviewId, review);
  return review;
}

/** The review if it's already here, so one seen before opens without a pause. */
export function loadedReview(reviewId: string): ReviewRecording | undefined {
  return loaded.get(reviewId);
}
