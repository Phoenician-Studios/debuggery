import { z } from 'zod/mini';

export const feedbackKinds = ['bug', 'idea', 'other'] as const;

export type FeedbackKind = (typeof feedbackKinds)[number];

export const maxFeedbackLength = 2000;

/** The page someone was on, as its address without the `#`, such as `/bug-hunt/pagination-gap`. */
export const feedbackPageSchema = z.string().check(z.maxLength(200), z.regex(/^(\/[a-z0-9-]+)+$/));

/** What a browser sends to `POST /api/feedback`. */
export const feedbackSchema = z.object({
  kind: z.enum(feedbackKinds),
  message: z.string().check(
    z.trim(),
    z.maxLength(maxFeedbackLength),
    // Something a person can read, because Jira refuses a ticket without any text.
    z.regex(/[^\s\p{Cc}]/u),
  ),
  /** Null when it isn't about one page. */
  page: z.nullable(feedbackPageSchema),
});

export type Feedback = z.infer<typeof feedbackSchema>;
