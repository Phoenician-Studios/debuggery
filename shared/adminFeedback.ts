import { z } from 'zod/mini';
import { feedbackKinds } from './feedback.ts';

/** At most this many that are open, and as many that are handled. */
export const maxFeedbackShown = 200;

/** What `GET /api/admin/feedback` answers, the newest first. */
export const feedbackListSchema = z.object({
  messages: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(feedbackKinds),
      message: z.string(),
      /** Null when it isn't about one page. */
      page: z.nullable(z.string()),
      sentAt: z.string(),
      isHandled: z.boolean(),
    }),
  ),
});

export type FeedbackMessage = z.infer<typeof feedbackListSchema>['messages'][number];

/** What admin sends to `POST /api/admin/feedback/handled`. */
export const handledMarkSchema = z.object({ id: z.string(), isHandled: z.boolean() });

export type HandledMark = z.infer<typeof handledMarkSchema>;
