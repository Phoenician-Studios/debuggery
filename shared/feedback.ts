import { z } from 'zod/mini';
import { sitePageSchema } from './sitePage.ts';

export const feedbackKinds = ['bug', 'idea', 'other'] as const;

export type FeedbackKind = (typeof feedbackKinds)[number];

export const maxFeedbackLength = 2000;

/** What a browser sends to `POST /api/feedback`. */
export const feedbackSchema = z.object({
  kind: z.enum(feedbackKinds),
  message: z.string().check(
    z.trim(),
    z.maxLength(maxFeedbackLength),
    // At least one character that a person can see.
    z.regex(/[^\s\p{Cc}]/u),
  ),
  /** Null when it isn't about one page. */
  page: z.nullable(sitePageSchema),
});

export type Feedback = z.infer<typeof feedbackSchema>;
