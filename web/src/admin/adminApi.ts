import {
  accountDetailsSchema,
  accountListSchema,
  type AccountDetails,
  type AdminAccount,
} from '../../../shared/adminAccounts.ts';
import {
  feedbackListSchema,
  type FeedbackMessage,
  type HandledMark,
} from '../../../shared/adminFeedback.ts';
import { adminTotalsSchema, type AdminTotals } from '../../../shared/adminTotals.ts';
import type { StandingChange } from '../../../shared/standing.ts';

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

export async function fetchAccounts(): Promise<AdminAccount[]> {
  return accountListSchema.parse(await fetchJson('/api/admin/accounts')).accounts;
}

/** What an account did, or null once it has been deleted. */
export async function fetchAccount(accountId: string): Promise<AccountDetails | null> {
  const response = await fetch(`/api/admin/account?id=${encodeURIComponent(accountId)}`);
  return response.status === 410 ? null : accountDetailsSchema.parse(await jsonOf(response));
}

export type ChangeOutcome = 'saved' | 'admin' | 'gone' | 'failed';

/** Limits or blocks an account, or lifts that again. Admins can't be limited. */
export async function saveStanding(change: StandingChange): Promise<ChangeOutcome> {
  const response = await postJson('/api/admin/account/standing', change);
  if (response?.ok) return 'saved';
  if (response?.status === 409) return 'admin';
  return response?.status === 410 ? 'gone' : 'failed';
}

export async function fetchFeedback(): Promise<FeedbackMessage[]> {
  return feedbackListSchema.parse(await fetchJson('/api/admin/feedback')).messages;
}

/** Marks a message as handled or not, and answers whether it was saved. */
export async function saveMark(mark: HandledMark): Promise<boolean> {
  return (await postJson('/api/admin/feedback/handled', mark))?.ok ?? false;
}

/** Null when the API can't be reached. */
async function postJson(path: string, body: object): Promise<Response | null> {
  try {
    return await fetch(path, { method: 'POST', body: JSON.stringify(body) });
  } catch {
    return null;
  }
}

const fetchJson = async (path: string) => jsonOf(await fetch(path));

async function jsonOf(response: Response): Promise<unknown> {
  if (!response.ok) throw new Error(`The API answered ${response.status}`);
  return response.json();
}
