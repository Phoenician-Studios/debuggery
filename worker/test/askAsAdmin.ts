import { env } from 'cloudflare:workers';
import worker from '../src/index.ts';
import { startSession } from '../src/sessions.ts';

export const site = 'https://debuggery.test';
const adminId = 5550142;

/** A request to the API from an account that's on the list of admins. */
export async function askAsAdmin(path: string, options: { method?: string; body?: string } = {}) {
  const admin = { provider: 'github', id: adminId, username: 'mira-dev' } as const;
  const token = await startSession(env.DB, admin, new Date());
  return worker.fetch(
    new Request(`${site}${path}`, {
      ...options,
      headers: { Cookie: `__Host-session=${token}`, Origin: site },
    }),
    { ...env, ADMINS: `github:${adminId}` },
  );
}
