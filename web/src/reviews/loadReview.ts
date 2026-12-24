import { reviewRecordingSchema, type ReviewRecording } from './recording.ts';

const recordingFiles = import.meta.glob<unknown>('./recordings/*.json', { import: 'default' });

/** Downloads one review's Recording, which is a file of its own. */
export async function loadReview(reviewId: string): Promise<ReviewRecording> {
  const load = recordingFiles[`./recordings/${reviewId}.json`];
  if (!load) throw new Error(`No Recording for ${reviewId}`);
  return reviewRecordingSchema.parse(await load());
}
