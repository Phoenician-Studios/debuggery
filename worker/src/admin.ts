import type { Env } from './env.ts';
import { readTotals } from './totalsStore.ts';

/** Tells the admin page that whoever is asking may see it. The gate has turned everyone else away. */
export async function openAdmin(): Promise<Response> {
  return new Response(null, { status: 204 });
}

export async function showTotals(_request: Request, env: Env): Promise<Response> {
  return Response.json(await readTotals(env.DB, new Date()));
}
