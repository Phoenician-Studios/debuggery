import {
  feedbackListSchema,
  type FeedbackMessage,
  type HandledMark,
} from '../../../shared/adminFeedback.ts';
import { adminTotalsSchema, type AdminTotals } from '../../../shared/adminTotals.ts';

/** Whether whoever is signed in may see admin. The server checks again on every admin request. */
export async function askIsAdmin(): Promise<boolean> {
  const { status } = await fetch('/api/admin');
  if (status === 204) return true;
  if (status === 404) return false;
  throw new Error(`The API answered ${status}`);
}

export async function fetchTotals(): Promise<AdminTotals> {
  return adminTotalsSchema.parse(await fetchJson('/api/admin/totals'));
}

export async function fetchFeedback(): Promise<FeedbackMessage[]> {
  return feedbackListSchema.parse(await fetchJson('/api/admin/feedback')).messages;
}

/** Marks a message as handled or not, and answers whether it was saved. */
export async function saveMark(mark: HandledMark): Promise<boolean> {
  try {
    const { ok } = await fetch('/api/admin/feedback/handled', {
      method: 'POST',
      body: JSON.stringify(mark),
    });
    return ok;
  } catch {
    return false;
  }
}

async function fetchJson(path: string): Promise<unknown> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`The API answered ${response.status}`);
  return response.json();
}
