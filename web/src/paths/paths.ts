import type { ItemId } from '../catalog/itemId.ts';

/** One thing to do at work, and the pages that teach it, from any Track, in the order to take them. */
export interface Path {
  /** Its place in the address, so it never changes. */
  id: string;
  name: string;
  /** What somebody can do after the last page. */
  promise: string;
  pages: readonly ItemId[];
}

/** paths.test.ts has the rules that each of them follows, and docs/adr/0075 says why. */
export const paths: readonly Path[] = [
  {
    id: 'on-call',
    name: 'On call',
    promise:
      'Work from an alert to the cause, using the logs, the data and the latest deploys, and fix it for good.',
    pages: [
      'lesson:debug-reproduce',
      'lesson:debug-look-inside',
      'incident:missing-boxes',
      'lesson:debug-narrow-down',
      'incident:members-only-pool',
      'lesson:debug-hypothesis',
      'incident:slow-today',
      'lesson:db-query-plans',
      'incident:empty-gift-card',
      'lesson:system-health',
      'incident:charged-twice',
      'lesson:system-retries',
      'lesson:system-idempotency',
      'incident:left-the-team',
      'incident:full-shelves',
      'lesson:system-queues',
      'incident:vanishing-names',
      'lesson:db-lost-updates',
      'incident:failed-orders',
      'lesson:system-rolling-deployments',
      'lesson:debug-fix-cause',
      'incident:frozen-bookings',
    ],
  },
  {
    id: 'race-conditions',
    name: 'Race conditions',
    promise:
      'Predict what goes wrong when two requests or threads reach the same data, and prevent it.',
    pages: [
      'lesson:async',
      'lesson:event-loop',
      'level:async-foreach-total',
      'level:stale-search-results',
      'lesson:many-requests',
      'problem:share-the-request',
      'lesson:java-threads',
      'level:leftover-company',
      'lesson:java-locks',
      'review:cache-the-menu',
      'problem:upload-a-few',
      'level:profile-fetch-stampede',
      'lesson:db-lost-updates',
      'lesson:db-isolation',
      'level:oversold-last-item',
      'lesson:db-deadlocks',
      'incident:vanishing-names',
    ],
  },
  {
    id: 'databases',
    name: 'Databases, from SQL to your code',
    promise:
      'Write the query, send it from TypeScript, Java or Python, and find out why it’s slow or wrong.',
    pages: [
      'lesson:db-select',
      'lesson:db-joins',
      'lesson:db-group-by',
      'problem:rides-in-june',
      'lesson:db-changing-rows',
      'lesson:db-constraints',
      'lesson:db-sql-injection',
      'lesson:db-from-code',
      'level:customer-search-injection',
      'lesson:db-transactions',
      'lesson:db-transactions-from-code',
      'lesson:db-indexes',
      'lesson:db-query-plans',
      'lesson:db-orms',
      'incident:slow-today',
      'level:n-plus-one-summary',
      'lesson:db-lost-updates',
      'incident:frozen-bookings',
      'level:oversold-last-item',
      'incident:vanishing-names',
    ],
  },
  {
    id: 'ai-and-mcp',
    name: 'Building with AI and MCP',
    promise:
      'Call a language model from your code, give it tools, and control what it can do, what it sees and what it costs.',
    pages: [
      'lesson:language-models',
      'lesson:json',
      'problem:check-the-forecast',
      'lesson:system-retries',
      'problem:retry-flaky-request',
      'problem:give-up-in-time',
      'lesson:system-caching',
      'lesson:testing-fakes',
      'incident:costly-assistant',
      'lesson:authentication',
      'lesson:tool-use',
      'level:someone-elses-invoice',
      'level:session-spread-first',
      'lesson:oauth',
      'lesson:mcp',
      'level:token-in-the-log',
      'review:shifts-from-an-assistant',
    ],
  },
  {
    id: 'ai-generated-code',
    name: 'Reviewing AI-generated code',
    promise:
      'Find what’s wrong with a change that a model wrote, and prove it with a test. In the last two code reviews, a model really wrote it.',
    pages: [
      'lesson:testing',
      'level:free-shipping-zero',
      'level:refund-switch-default',
      'lesson:code-review',
      'review:split-a-bill',
      'level:cart-count-as-cast',
      'lesson:ai-generated-code',
      'level:unawaited-try-fallback',
      'level:someone-elses-invoice',
      'lesson:testing-fakes',
      'review:renew-a-loan',
      'lesson:debug-regression-test',
      'level:renewal-date-overflow',
      'lesson:property-based-testing',
      'level:memoize-object-key',
      'review:last-twenty-attempts',
      'review:hourly-question-email',
    ],
  },
];

export function findPath(id: string): Path | undefined {
  return paths.find((path) => path.id === id);
}
