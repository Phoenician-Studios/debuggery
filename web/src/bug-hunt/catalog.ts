import { recordingSchema, type Recording } from '../levels/recording.ts';

const recordingFiles = import.meta.glob<unknown>('../levels/recordings/*.json', {
  eager: true,
  import: 'default',
});

const difficultyOrder: Record<Recording['difficulty'], number> = { easy: 0, medium: 1, hard: 2 };

/** Every recorded Level, easiest first. Parsing here means a bad Recording fails the build. */
export const levels: readonly Recording[] = Object.values(recordingFiles)
  .map((file) => recordingSchema.parse(file))
  .sort(
    (a, b) =>
      difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty] ||
      a.title.localeCompare(b.title),
  );

export function findLevel(id: string): Recording | undefined {
  return levels.find((level) => level.id === id);
}
