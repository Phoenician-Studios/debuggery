import {
  feedbackListSchema,
  type FeedbackMessage,
  type HandledMark,
} from '../../../shared/adminFeedback.ts';
import {
  supportTicketListSchema,
  type SavedTicket,
  type TicketStateChange,
} from '../../../shared/adminSupportTickets.ts';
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

export async function fetchTickets(): Promise<SavedTicket[]> {
  return supportTicketListSchema.parse(await fetchJson('/api/admin/support-tickets')).tickets;
}

/** Marks a message as handled or not, and answers whether it was saved. */
export function saveMark(mark: HandledMark): Promise<boolean> {
  return saveChange('/api/admin/feedback/handled', mark);
}

/** Changes where a support ticket stands, and answers whether it was saved. */
export function saveTicketState(change: TicketStateChange): Promise<boolean> {
  return saveChange('/api/admin/support-tickets/state', change);
}

async function saveChange(path: string, change: object): Promise<boolean> {
  try {
    const { ok } = await fetch(path, { method: 'POST', body: JSON.stringify(change) });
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
