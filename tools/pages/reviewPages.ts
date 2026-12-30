import type { ReviewRecording } from '../../web/src/catalog/reviewRecording.ts';
import type { FileDiff } from '../../web/src/code/fileDiff.ts';
import { conceptName } from '../../web/src/concepts/concepts.ts';
import type { Answers } from './answers.ts';
import { neededWords } from './neededWords.ts';
import type { LoadModule, SitePage } from './sitePage.ts';

/** A page for every code review, with the pull request as its author opened it. */
export async function reviewPages(load: LoadModule): Promise<SitePage[]> {
  const { reviews, pageKindOf } =
    await load<typeof import('../../web/src/catalog/reviews.ts')>('/src/catalog/reviews.ts');
  const { loadReview } = await load<typeof import('../../web/src/reviews/loadReview.ts')>(
    '/src/reviews/loadReview.ts',
  );
  const { reviewHref } =
    await load<typeof import('../../web/src/addresses/hrefs.ts')>('/src/addresses/hrefs.ts');

  return Promise.all(
    reviews.map(async ({ id, title, summary }) => {
      const address = reviewHref(id);
      const review = await loadReview(id);
      return {
        address,
        title: `${title} · ${pageKindOf(review)}`,
        description: summary,
        modules: ['src/reviews/openBuiltReview.tsx', `src/reviews/recordings/${id}.json`],
        answers: { ...answersTo(review), neededWords: neededWords[address] ?? [] },
      };
    }),
  );
}

function answersTo(review: ReviewRecording): Omit<Answers, 'neededWords'> {
  const { points, decoys, improvements, project, description, files } = review;
  return {
    names: review.concepts.map(conceptName),
    texts: [
      review.takeaway,
      ...points.flatMap(({ title, comment, explanation, failingTest = '' }) => [
        title,
        comment,
        explanation,
        failingTest,
      ]),
      ...decoys.map(({ reply }) => reply),
    ],
    code: codeIn(improvements.flatMap(addedLines)),
    given: [
      review.title,
      project,
      description.intro,
      ...description.points,
      ...files.map(({ lines }) => codeIn(lines)),
    ],
  };
}

const addedLines = ({ lines }: FileDiff) => lines.filter((line) => line.startsWith('+'));

/** The code of a diff's lines, without the sign that each one starts with. */
const codeIn = (lines: readonly string[]) => lines.map((line) => line.slice(1)).join('\n');
