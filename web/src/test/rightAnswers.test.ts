import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { z } from 'zod/mini';

const recordingFolders = ['levels', 'incidents'].map(
  (feature) => new URL(`../${feature}/recordings/`, import.meta.url),
);

const recordingSchema = z.object({
  id: z.string(),
  fixes: z.array(z.object({ summary: z.string(), correct: z.boolean() })),
  preventions: z._default(z.array(z.object({ summary: z.string(), worth: z.string() })), []),
});

interface Choice {
  summary: string;
  isRight: boolean;
}

const recordings = recordingFolders.flatMap((folder) =>
  readdirSync(folder).map((file) =>
    recordingSchema.parse(JSON.parse(readFileSync(new URL(file, folder), 'utf8'))),
  ),
);

/** How long the right answer is next to the longest wrong one. Above 1, it stands out. */
function lengthRatio(choices: Choice[]): number {
  const longest = (isRight: boolean) =>
    Math.max(
      ...choices
        .filter((choice) => choice.isRight === isRight)
        .map(({ summary }) => summary.length),
    );
  return longest(true) / longest(false);
}

const questions = recordings.flatMap(({ id, fixes, preventions }) => [
  {
    name: `${id}: fixes`,
    ratio: lengthRatio(fixes.map(({ summary, correct }) => ({ summary, isRight: correct }))),
  },
  ...(preventions.length === 0
    ? []
    : [
        {
          name: `${id}: preventions`,
          ratio: lengthRatio(
            preventions.map(({ summary, worth }) => ({ summary, isRight: worth === 'best' })),
          ),
        },
      ]),
]);

it('has no right answer that stands out by its length', () => {
  expect(questions.filter(({ ratio }) => ratio > 1.25)).toEqual([]);
});

it('has a right answer that is the longest at most half of the time', () => {
  const longest = questions.filter(({ ratio }) => ratio > 1).map(({ name }) => name);
  expect(longest.length / questions.length, longest.join('\n')).toBeLessThanOrEqual(0.5);
});
