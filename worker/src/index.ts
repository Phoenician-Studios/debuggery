import { adminPath, isAdminPath, requireAdmin } from './adminGate.ts';
import type { Env } from './env.ts';
import { HandledError } from './handledError.ts';
import { limitAddress } from './limits.ts';
import { describeError, logRequest } from './requestLog.ts';
import { matchRoute, type Match } from './routes.ts';
import { jobFor } from './schedule.ts';

interface Outcome {
  route: string;
  response: Response;
  error?: string;
}

async function respond(request: Request, env: Env): Promise<Outcome> {
  const path = new URL(request.url).pathname;
  const match = matchRoute(request.method, path);
  const isAdmin = isAdminPath(path);
  try {
    // Before anything reads the database.
    await limitAddress(request, env.API_LIMIT);
    // Before the routes, so that nobody else can tell which ones there are.
    if (isAdmin) await requireAdmin(request, env);
  } catch (error) {
    return failedOutcome(isAdmin ? adminPath : nameOf(match), error);
  }
  return runRoute(request, env, match);
}

/** What the log calls a route. It never has an address that the site doesn't know. */
function nameOf(match: Match): string {
  switch (match.kind) {
    case 'found':
      return match.route.path;
    case 'wrong-method':
      return match.path;
    case 'unknown':
      return 'unknown';
  }
}

async function runRoute(request: Request, env: Env, match: Match): Promise<Outcome> {
  const route = nameOf(match);
  if (match.kind === 'unknown') return { route, response: failure(404, 'not-found') };
  if (match.kind === 'wrong-method') {
    const response = failure(405, 'method-not-allowed');
    response.headers.set('Allow', match.allowed.join(', '));
    return { route, response };
  }

  try {
    return { route, response: await match.route.handle(request, env) };
  } catch (error) {
    return failedOutcome(route, error);
  }
}

function failedOutcome(route: string, error: unknown): Outcome {
  const response = error instanceof HandledError ? error.response : failure(500, 'internal');
  return { route, response, error: describeError(error) };
}

function failure(status: number, code: string): Response {
  return Response.json({ error: code }, { status });
}

/** Everything under `/api`, and what runs on a schedule. Pages and assets don't run any of this. */
export default {
  async fetch(request, env) {
    const startedAt = Date.now();
    const requestId = crypto.randomUUID();
    const { route, response, error } = await respond(request, env);

    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('X-Request-Id', requestId);
    logRequest({
      requestId,
      method: request.method,
      route,
      status: response.status,
      durationMs: Date.now() - startedAt,
      ...(error === undefined ? {} : { error }),
    });
    return response;
  },

  async scheduled({ cron, scheduledTime }, env) {
    const startedAt = Date.now();
    const { event, run } = jobFor(cron);
    try {
      const result = await run(env, new Date(scheduledTime));
      console.log(JSON.stringify({ event, ...result, durationMs: Date.now() - startedAt }));
    } catch (error) {
      console.error(JSON.stringify({ event, error: describeError(error) }));
      throw error;
    }
  },
} satisfies ExportedHandler<Env>;
