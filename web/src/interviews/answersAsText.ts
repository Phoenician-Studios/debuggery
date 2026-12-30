import type { InterviewSummary } from '../catalog/interviews.ts';
import { designSteps } from '../system-design/designSteps.ts';
import type { Answers } from './answers.ts';
import { stepNumbers } from './interview.ts';

/** Everything the player wrote, to take along. Steps they left empty are left out. */
export function answersAsText({ title }: InterviewSummary, { texts }: Answers): string {
  const written = stepNumbers.flatMap((step) => {
    const text = texts[step]?.trim();
    return text ? [`${step}. ${designSteps[step - 1]?.name}\n${text}`] : [];
  });
  return written.length === 0 ? '' : [title, ...written].join('\n\n');
}
