import { adminTotalsSchema, type AdminTotals } from '../../../shared/adminTotals.ts';

/** Whether whoever is signed in may see admin. The server checks again on every admin request. */
export async function askIsAdmin(): Promise<boolean> {
  const { status } = await fetch('/api/admin');
  if (status === 204) return true;
  if (status === 404) return false;
  throw new Error(`The API answered ${status}`);
}

export async function fetchTotals(): Promise<AdminTotals> {
  const response = await fetch('/api/admin/totals');
  if (!response.ok) throw new Error(`The API answered ${response.status}`);
  return adminTotalsSchema.parse(await response.json());
}
