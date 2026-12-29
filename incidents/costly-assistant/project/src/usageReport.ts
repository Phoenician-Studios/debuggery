import type { DatabaseSync } from 'node:sqlite';

/** What the provider charges, in US dollars for a million tokens. */
const prices = { input: 5, cachedInput: 0.5, output: 25 };

/** What the assistant cost each day, and why. The office gets this every morning. */
export function dailyUsage(db: DatabaseSync) {
  return db
    .prepare(
      `SELECT substr(at, 1, 10) AS day,
              round((sum(input_tokens - cached_tokens) * ${prices.input}
                + sum(cached_tokens) * ${prices.cachedInput}
                + sum(output_tokens) * ${prices.output}) / 1e6, 2) AS cost_usd,
              round(sum(input_tokens) / 1e6, 2) AS input_millions,
              round(sum(cached_tokens) / 1e6, 2) AS of_which_cached,
              round(sum(output_tokens) / 1e6, 3) AS output_millions,
              count(DISTINCT conversation) AS conversations
       FROM responses GROUP BY day ORDER BY day`,
    )
    .all();
}
