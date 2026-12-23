import { byDifficulty } from '../difficulty/difficulty.ts';
import { recordingSchema, type Recording } from '../levels/recording.ts';

const recordingFiles = import.meta.glob<unknown>('../levels/recordings/*.json', {
  eager: true,
  import: 'default',
});

/** Every recorded Level, easiest first. Parsing here means a bad Recording fails the build. */
export const levels: readonly Recording[] = Object.values(recordingFiles)
  .map((file) => recordingSchema.parse(file))
  .sort((a, b) => byDifficulty(a, b) || a.title.localeCompare(b.title));

export function findLevel(id: string): Recording | undefined {
  return levels.find((level) => level.id === id);
}
