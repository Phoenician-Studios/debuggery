import type { FeedbackKind } from '../../../shared/feedback.ts';

/** The kinds of message, as the visitor chose between them. */
export const kindNames: Readonly<Record<FeedbackKind, string>> = {
  bug: 'Something’s broken',
  idea: 'I have an idea',
  other: 'Something else',
};
