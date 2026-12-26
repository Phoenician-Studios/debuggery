import { adminPath, isAdminPath, requireAdmin } from './adminGate.ts';
import { cleanUp } from './cleanUp.ts';
import type { Env } from './env.ts';
import { HandledError } from './handledError.ts';
import { describeError, logRequest } from './requestLog.ts';
import { matchRoute, type Match } from './routes.ts';

interface Outcome {
  route: string;
  response: Response;
  error?: string;
}

async function respond(request: Request, env: Env): Promise<Outcome> {
  const path = new URL(request.url).pathname;
  if (isAdminPath(path)) {
    // Before the routes, so that nobody else can tell which ones there are.
    try {
      await requireAdmin(request, env);
    } catch (error) {
      return failedOutcome(adminPath, error);
    }
  }
  return runRoute(request, env, matchRoute(request.method, path));
}

async function runRoute(request: Request, env: Env, match: Match): Promise<Outcome> {
  if (match.kind === 'unknown') {
    return { route: 'unknown', response: failure(404, 'not-found') };
  }
  if (match.kind === 'wrong-method') {
    const response = failure(405, 'method-not-allowed');
    response.headers.set('Allow', match.allowed.join(', '));
    return { route: match.path, response };
  }

  const { path, handle } = match.route;
  try {
    return { route: path, response: await handle(request, env) };
  } catch (error) {
    return failedOutcome(path, error);
  }
}

function failedOutcome(route: string, error: unknown): Outcome {
  const response = error instanceof HandledError ? error.response : failure(500, 'internal');
  return { route, response, error: describeError(error) };
}

function failure(status: number, code: string): Response {
  return Response.json({ error: code }, { status });
}

/** Everything under `/api`, and the daily clean-up. Pages and assets don't run any of this. */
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

  /** Runs once a day, on the schedule in wrangler.jsonc. */
  async scheduled({ scheduledTime }, env) {
    const startedAt = Date.now();
    const event = 'clean-up';
    try {
      const result = await cleanUp(env.DB, new Date(scheduledTime));
      console.log(JSON.stringify({ event, ...result, durationMs: Date.now() - startedAt }));
    } catch (error) {
      console.error(JSON.stringify({ event, error: describeError(error) }));
      throw error;
    }
  },
} satisfies ExportedHandler<Env>;
