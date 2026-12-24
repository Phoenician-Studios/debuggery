export type ClaimRule = 'check-then-save' | 'save-if-free' | 'one-at-a-time';
export type DatabaseSize = 'small' | 'medium' | 'large';

/** Everything the player decides. */
export interface Design {
  servers: number;
  database: DatabaseSize;
  /** How old the seat map on the page may be, in seconds. 0 asks the database every time. */
  mapAgeSeconds: number;
  claim: ClaimRule;
  /** How long an unpaid seat is kept for someone. Null keeps it forever. */
  holdMinutes: number | null;
  /** How many people a minute the waiting room lets in. Null is no waiting room. */
  letInPerMinute: number | null;
}

/** The lowest and highest number the player can pick for each. */
export const limits = {
  servers: { min: 1, max: 12 },
  mapAgeSeconds: { min: 0, max: 60 },
  holdMinutes: { min: 1, max: 30 },
  letInPerMinute: { min: 50, max: 5000 },
};

/** What the team built for a quiet week. It fails, and the player repairs it. */
export const firstDesign: Design = {
  servers: 1,
  database: 'small',
  mapAgeSeconds: 0,
  claim: 'check-then-save',
  holdMinutes: null,
  letInPerMinute: null,
};

/** How many queries each size works on at the same time. */
export const databaseQueries: Record<DatabaseSize, number> = { small: 4, medium: 12, large: 40 };

export const prices = {
  server: 20,
  database: { small: 40, medium: 120, large: 240 } satisfies Record<DatabaseSize, number>,
  waitingRoom: 50,
};

/** Dollars for the evening. */
export function costOf(design: Design): number {
  return (
    design.servers * prices.server +
    prices.database[design.database] +
    (design.letInPerMinute === null ? 0 : prices.waitingRoom)
  );
}
