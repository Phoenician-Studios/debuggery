/** What GitHub says about a job that another one waited for. */
export interface JobOutcome {
  /** `success`, `failure`, `skipped` or `cancelled`. A job that ran out of time is `cancelled` too. */
  result: string;
  outputs?: Record<string, string>;
}

/**
 * Why this run can't be released, with one line for each job in the way. Empty when it can.
 *
 * Every job has to have passed. A skipped one only counts if `plan` skipped it, because the same
 * files had passed before. Anything else stops the release, including a result this doesn't know.
 */
export function reasonsNotToRelease({ plan, ...checks }: Record<string, JobOutcome>): string[] {
  if (plan?.result !== 'success') return [`plan: ${plan?.result ?? 'missing'}`];
  const passedBefore = JSON.parse(plan.outputs?.['passed'] || '[]') as string[];
  return Object.entries(checks)
    .filter(
      ([name, { result }]) =>
        result !== 'success' && !(result === 'skipped' && passedBefore.includes(name)),
    )
    .map(([name, { result }]) => `${name}: ${result}`);
}
