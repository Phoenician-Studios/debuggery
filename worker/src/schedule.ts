import { cleanUp } from './cleanUp.ts';
import type { Env } from './env.ts';
import { sendInboxNotice } from './inboxNotice.ts';

interface Job {
  /** What the job is called in the logs. */
  event: string;
  /** Answers with what's worth logging. */
  run: (env: Env, now: Date) => Promise<object>;
}

/** What runs when. The keys are the `crons` in wrangler.jsonc, in UTC. */
const jobs: Readonly<Record<string, Job>> = {
  '17 9 * * *': { event: 'clean-up', run: ({ DB }, now) => cleanUp(DB, now) },
  '43 * * * *': { event: 'inbox-notice', run: sendInboxNotice },
};

/** Finds the job for a schedule. One without a job is a mistake that shouldn't go unnoticed. */
export function jobFor(cron: string): Job {
  const job = jobs[cron];
  if (!job) throw new Error(`Nothing runs on the schedule "${cron}"`);
  return job;
}
