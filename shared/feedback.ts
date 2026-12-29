import { z } from 'zod/mini';
import { sitePageSchema } from './sitePage.ts';
import { visitorMessageSchema } from './visitorMessage.ts';

export const feedbackKinds = ['bug', 'idea', 'other'] as const;

export type FeedbackKind = (typeof feedbackKinds)[number];

/** What a browser sends to `POST /api/feedback`. */
export const feedbackSchema = z.object({
  kind: z.enum(feedbackKinds),
  message: visitorMessageSchema,
  /** Null when it isn't about one page. */
  page: z.nullable(sitePageSchema),
});

export type Feedback = z.infer<typeof feedbackSchema>;
