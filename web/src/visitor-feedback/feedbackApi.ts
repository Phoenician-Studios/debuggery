import type { Feedback } from '../../../shared/feedback.ts';

export type SendOutcome = 'sent' | 'too-many' | 'failed';

export async function sendFeedback(feedback: Feedback): Promise<SendOutcome> {
  try {
    const { ok, status } = await fetch('/api/feedback', {
      method: 'POST',
      body: JSON.stringify(feedback),
    });
    if (ok) return 'sent';
    return status === 429 ? 'too-many' : 'failed';
  } catch {
    return 'failed';
  }
}
