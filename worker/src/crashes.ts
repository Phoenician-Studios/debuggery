import { cleanCrashMessage, crashSchema } from '../../shared/crashes.ts';
import { addCrash } from './crashStore.ts';
import type { Env } from './env.ts';
import { limitAddress } from './limits.ts';
import { readBody } from './readBody.ts';
import { requireSameOrigin } from './sameOrigin.ts';

/** Adds one to today's count of a crash in our own code. */
export async function countCrash(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  await limitAddress(request, env.CRASHES_LIMIT);

  const crash = await readBody(request, crashSchema);
  // The browser has cleaned it already, but not everything that calls this has to be our page.
  const message = cleanCrashMessage(crash.message);
  await addCrash(env.DB, { ...crash, message }, new Date());
  return new Response(null, { status: 204 });
}
