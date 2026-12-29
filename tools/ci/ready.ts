/**
 * Fails when a check didn't pass, so that nothing is released. CI runs it with plain Node before
 * anything is installed, so it can't import a package.
 */
import { reasonsNotToRelease, type JobOutcome } from './mayRelease.ts';

const jobs = JSON.parse(process.env['NEEDS'] ?? '') as Record<string, JobOutcome>;
const reasons = reasonsNotToRelease(jobs);

if (reasons.length > 0) {
  console.log(`::error::Not released, because a check didn't pass. ${reasons.join(', ')}`);
  process.exitCode = 1;
}
