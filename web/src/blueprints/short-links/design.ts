export type CodeRule = 'save-anyway' | 'save-if-free' | 'count-up';
export type MissRule = 'everyone-asks' | 'one-asks';

/** Everything the player decides. */
export interface Design {
  servers: number;
  /** How many links the cache has room for. */
  cachedLinks: number;
  /** How long the cache may use a link before it asks the database again. */
  keepSeconds: number;
  /** What happens when many people want a link that isn't in the cache. */
  onMiss: MissRule;
  codeLength: number;
  codes: CodeRule;
}

/** The lowest and highest number the player can pick for each. */
export const limits = {
  servers: { min: 1, max: 12 },
  cachedLinks: { min: 0, max: 50_000 },
  keepSeconds: { min: 1, max: 3600 },
  codeLength: { min: 4, max: 10 },
};

/** What the team built when it had one customer. It fails, and the player repairs it. */
export const firstDesign: Design = {
  servers: 2,
  cachedLinks: 500,
  keepSeconds: 60,
  onMiss: 'everyone-asks',
  codeLength: 5,
  codes: 'save-anyway',
};

export const prices = { server: 20, thousandCachedLinks: 5, database: 60 };

/** Dollars for the morning. */
export function costOf({ servers, cachedLinks }: Design): number {
  return (
    prices.database +
    servers * prices.server +
    Math.ceil(cachedLinks / 1000) * prices.thousandCachedLinks
  );
}
