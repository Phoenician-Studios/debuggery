import type { Env } from './env.ts';

/** Reads from a table the migrations create, so a database that was never migrated counts as unhealthy. */
export async function health(_request: Request, env: Env): Promise<Response> {
  await env.DB.prepare('SELECT 1 FROM players LIMIT 1').first();
  return Response.json({ site: env.SITE, database: 'ok' });
}
