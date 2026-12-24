export const morningMinutes = 5;

/** Links that somebody clicks in a morning. Number 0 is the most popular. */
export const activeLinks = 10_000;
export const newLinksPerSecond = 5;

export interface Morning {
  seed: number;
  clicksPerSecond: number;
  /** A link that a host reads out, and the share of all clicks it gets from then on. */
  onAir: { atMinute: number; share: number } | null;
  /** The cache starts again at this minute, with nothing in it. */
  cacheRestartsAtMinute: number | null;
}

/** The morning the player designs for, and can run as often as they like. */
export const weekday: Morning = {
  seed: 7,
  clicksPerSecond: 800,
  onAir: null,
  cacheRestartsAtMinute: null,
};

/** The morning a design has to survive after it meets every target on the first one. */
export const bigShow: Morning = {
  seed: 23,
  clicksPerSecond: 1500,
  onAir: { atMinute: 1, share: 0.7 },
  cacheRestartsAtMinute: 3,
};
