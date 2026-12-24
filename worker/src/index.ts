import { cleanUp } from './cleanUp.ts';
import type { Env } from './env.ts';
import { fileWaitingFeedback } from './feedback.ts';
import { HandledError } from './handledError.ts';
import { describeError, logRequest } from './requestLog.ts';
import { matchRoute } from './routes.ts';

interface Outcome {
  route: string;
  response: Response;
  error?: string;
}

async function respond(request: Request, env: Env): Promise<Outcome> {
  const match = matchRoute(request.method, new URL(request.url).pathname);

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
    const response = error instanceof HandledError ? error.response : failure(500, 'internal');
    return { route: path, response, error: describeError(error) };
  }
}

function failure(status: number, code: string): Response {
  return Response.json({ error: code }, { status });
}

/** Everything under `/api`, and the daily jobs. Pages and assets don't run any of this. */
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

  /** Runs once a day, on the schedule in wrangler.jsonc. One job failing doesn't stop the other. */
  async scheduled({ scheduledTime }, env) {
    const now = new Date(scheduledTime);
    const jobs = await Promise.allSettled([
      runJob('clean-up', () => cleanUp(env.DB, now)),
      runJob('feedback-retry', () => fileWaitingFeedback(env, now)),
    ]);
    const failed = jobs.find((job) => job.status === 'rejected');
    if (failed) throw failed.reason;
  },
} satisfies ExportedHandler<Env>;

/** Runs a daily job and logs what it did. A failure is logged and passed on, so Cloudflare sees it. */
async function runJob(event: string, job: () => Promise<object>): Promise<void> {
  const startedAt = Date.now();
  try {
    const result = await job();
    console.log(JSON.stringify({ event, ...result, durationMs: Date.now() - startedAt }));
  } catch (error) {
    console.error(JSON.stringify({ event, error: describeError(error) }));
    throw error;
  }
}
